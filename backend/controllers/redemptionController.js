// backend/controllers/redemptionController.js
import pool from "../db.js";
import fraudDetectionService from '../services/fraudDetectionService.js';

/**
 * Story 1: Validate Coupon on Redemption
 * POST /api/redemptions/redeem
 * Body: { coupon_code, user_id?, transaction_id?, device_fingerprint?, location_data? }
 */
export const redeemCoupon = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { 
      coupon_code, 
      user_id = null, 
      transaction_id = null,
      device_fingerprint = null,
      location_data = null
    } = req.body;

    if (!coupon_code) {
      return res.status(400).json({ 
        success: false,
        message: 'Coupon code is required' 
      });
    }

    // Get client info for fraud detection
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('User-Agent') || 'Unknown';

    // Story 4: Check rate limiting to prevent brute force
    const rateLimitCheck = await fraudDetectionService.checkRateLimit(ipAddress);
    if (rateLimitCheck.isLimited) {
      return res.status(429).json({
        success: false,
        message: 'Too many redemption attempts. Please try again later.',
        remaining_attempts: rateLimitCheck.remaining
      });
    }

    await connection.beginTransaction();

    // Get coupon details
    const [coupons] = await connection.query(
      `SELECT c.*, camp.discount_type, camp.discount_value, camp.name as campaign_name
       FROM coupons c
       LEFT JOIN campaigns camp ON c.campaign_id = camp.id
       WHERE c.code = ?`,
      [coupon_code]
    );

    if (!coupons || coupons.length === 0) {
      // Story 5: Handle invalid coupons
      await logRedemption(connection, {
        couponId: null,
        userId: user_id,
        campaignId: null,
        status: 'invalid',
        ipAddress,
        userAgent,
        deviceFingerprint: device_fingerprint,
        locationData: location_data,
        failureReason: 'Coupon code not found'
      });

      // Log fraud attempt for code guessing
      await fraudDetectionService.logFraudAttempt({
        userId: user_id,
        couponId: null,
        fraudType: 'code_guessing',
        ipAddress,
        deviceFingerprint,
        userAgent,
        attemptDetails: { code: coupon_code },
        riskScore: 30
      });

      await connection.commit();
      return res.status(404).json({
        success: false,
        message: 'Invalid coupon code. Please check and try again.'
      });
    }

    const coupon = coupons[0];

    // Story 1 & 5: Validate coupon eligibility
    const validation = await fraudDetectionService.validateCouponEligibility(coupon.id);
    
    if (!validation.valid) {
      const statusMap = {
        'duplicate': 'duplicate',
        'expired': 'expired',
        'invalid': 'invalid'
      };

      await logRedemption(connection, {
        couponId: coupon.id,
        userId: user_id,
        campaignId: coupon.campaign_id,
        status: statusMap[validation.reason] || 'failed',
        ipAddress,
        userAgent,
        deviceFingerprint: device_fingerprint,
        locationData: location_data,
        failureReason: validation.message
      });

      // Story 2: Log duplicate redemption attempts as fraud
      if (validation.reason === 'duplicate') {
        await fraudDetectionService.logFraudAttempt({
          userId: user_id,
          couponId: coupon.id,
          fraudType: 'duplicate_redemption',
          ipAddress,
          deviceFingerprint,
          userAgent,
          attemptDetails: { code: coupon_code },
          riskScore: 60
        });
      }

      // Story 5: Log expired code attempts
      if (validation.reason === 'expired') {
        await fraudDetectionService.logFraudAttempt({
          userId: user_id,
          couponId: coupon.id,
          fraudType: 'expired_code',
          ipAddress,
          deviceFingerprint,
          userAgent,
          attemptDetails: { code: coupon_code, expiry_date: coupon.expiry_date },
          riskScore: 20
        });
      }

      await connection.commit();
      return res.status(400).json({
        success: false,
        message: validation.message,
        reason: validation.reason
      });
    }

    // Story 4: Detect suspicious patterns
    const suspiciousCheck = await fraudDetectionService.detectSuspiciousPattern(
      user_id, 
      ipAddress, 
      device_fingerprint
    );

    if (suspiciousCheck.isSuspicious) {
      const riskScore = await fraudDetectionService.calculateRiskScore(
        user_id, 
        ipAddress, 
        device_fingerprint
      );

      await fraudDetectionService.logFraudAttempt({
        userId: user_id,
        couponId: coupon.id,
        fraudType: 'suspicious_pattern',
        ipAddress,
        deviceFingerprint,
        userAgent,
        attemptDetails: {
          userAttempts: suspiciousCheck.userAttempts,
          ipAttempts: suspiciousCheck.ipAttempts,
          deviceAttempts: suspiciousCheck.deviceAttempts
        },
        riskScore
      });

      // Block high-risk attempts
      if (riskScore >= 70) {
        await logRedemption(connection, {
          couponId: coupon.id,
          userId: user_id,
          campaignId: coupon.campaign_id,
          status: 'failed',
          ipAddress,
          userAgent,
          deviceFingerprint: device_fingerprint,
          locationData: location_data,
          failureReason: 'Suspicious activity detected'
        });

        await connection.commit();
        return res.status(403).json({
          success: false,
          message: 'Suspicious activity detected. Please contact support.',
          risk_score: riskScore
        });
      }
    }

    // Story 2: Mark coupon as redeemed (prevent duplicate redemptions)
    await connection.query(
      `UPDATE coupons 
       SET is_used = 1, status = 'redeemed', redeemed_at = NOW(), redeemed_by = ?
       WHERE id = ? AND is_used = 0`,
      [user_id, coupon.id]
    );

    // Calculate discount
    let discountApplied = 0;
    if (coupon.discount_type === 'percentage') {
      discountApplied = coupon.discount_value; // Store percentage value
    } else {
      discountApplied = coupon.discount_value; // Store fixed amount
    }

    // Story 3: Log successful redemption
    await logRedemption(connection, {
      couponId: coupon.id,
      userId: user_id,
      campaignId: coupon.campaign_id,
      status: 'success',
      ipAddress,
      userAgent,
      deviceFingerprint: device_fingerprint,
      locationData: location_data,
      discountApplied,
      transactionId: transaction_id,
      failureReason: null
    });

    // Update campaign redemption count
    await connection.query(
      `UPDATE campaigns SET total_redemptions = total_redemptions + 1 WHERE id = ?`,
      [coupon.campaign_id]
    );

    await connection.commit();

    // Story 1: Return instant feedback with discount details
    res.json({
      success: true,
      message: 'Coupon redeemed successfully! 🎉',
      data: {
        coupon_id: coupon.id,
        campaign_name: coupon.campaign_name,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
        discount_applied: discountApplied,
        redeemed_at: new Date()
      }
    });

  } catch (error) {
    await connection.rollback();
    console.error('Redemption error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing redemption. Please try again.',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

/**
 * Validate coupon without redeeming
 * GET /api/redemptions/validate/:code
 */
export const validateCoupon = async (req, res) => {
  try {
    const { code } = req.params;

    const [coupons] = await pool.query(
      `SELECT c.*, camp.discount_type, camp.discount_value, camp.name as campaign_name,
              camp.status as campaign_status
       FROM coupons c
       LEFT JOIN campaigns camp ON c.campaign_id = camp.id
       WHERE c.code = ?`,
      [code]
    );

    if (!coupons || coupons.length === 0) {
      return res.status(404).json({
        valid: false,
        message: 'Coupon code not found'
      });
    }

    const coupon = coupons[0];
    const validation = await fraudDetectionService.validateCouponEligibility(coupon.id);

    if (!validation.valid) {
      return res.json({
        valid: false,
        message: validation.message,
        reason: validation.reason
      });
    }

    res.json({
      valid: true,
      message: 'Coupon is valid and ready to redeem',
      data: {
        campaign_name: coupon.campaign_name,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value,
        expiry_date: coupon.expiry_date,
        status: coupon.status
      }
    });
  } catch (error) {
    console.error('Validation error:', error);
    res.status(500).json({
      valid: false,
      message: 'Error validating coupon'
    });
  }
};

/**
 * Story 3: Get redemption history
 * GET /api/redemptions/history?user_id=...&campaign_id=...
 */
export const getRedemptionHistory = async (req, res) => {
  try {
    const { user_id, campaign_id, status, start_date, end_date, limit = 100 } = req.query;

    let query = `
      SELECT rl.*, c.code as coupon_code, camp.name as campaign_name,
             u.name as user_name, u.email as user_email
      FROM redemption_logs rl
      LEFT JOIN coupons c ON rl.coupon_id = c.id
      LEFT JOIN campaigns camp ON rl.campaign_id = camp.id
      LEFT JOIN users u ON rl.user_id = u.id
      WHERE 1=1
    `;

    const params = [];

    if (user_id) {
      query += ' AND rl.user_id = ?';
      params.push(user_id);
    }

    if (campaign_id) {
      query += ' AND rl.campaign_id = ?';
      params.push(campaign_id);
    }

    if (status) {
      query += ' AND rl.redemption_status = ?';
      params.push(status);
    }

    if (start_date && end_date) {
      query += ' AND rl.redeemed_at BETWEEN ? AND ?';
      params.push(start_date, end_date);
    }

    query += ' ORDER BY rl.redeemed_at DESC LIMIT ?';
    params.push(parseInt(limit));

    const [history] = await pool.query(query, params);

    res.json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    console.error('Error fetching redemption history:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching redemption history'
    });
  }
};

/**
 * Story 4: Get fraud attempts (admin only)
 * GET /api/redemptions/fraud-attempts
 */
export const getFraudAttempts = async (req, res) => {
  try {
    const { fraud_type, start_date, end_date, limit = 100 } = req.query;

    let query = `
      SELECT fa.*, u.name as user_name, u.email as user_email,
             c.code as coupon_code
      FROM fraud_attempts fa
      LEFT JOIN users u ON fa.user_id = u.id
      LEFT JOIN coupons c ON fa.coupon_id = c.id
      WHERE 1=1
    `;

    const params = [];

    if (fraud_type) {
      query += ' AND fa.fraud_type = ?';
      params.push(fraud_type);
    }

    if (start_date && end_date) {
      query += ' AND fa.detected_at BETWEEN ? AND ?';
      params.push(start_date, end_date);
    }

    query += ' ORDER BY fa.detected_at DESC LIMIT ?';
    params.push(parseInt(limit));

    const [attempts] = await pool.query(query, params);

    // Get statistics
    const stats = await fraudDetectionService.getFraudStatistics(start_date, end_date);

    res.json({
      success: true,
      count: attempts.length,
      statistics: stats,
      data: attempts
    });
  } catch (error) {
    console.error('Error fetching fraud attempts:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching fraud attempts'
    });
  }
};

/**
 * Helper function to log redemptions
 * Story 3: Log all redemption attempts for audit
 */
async function logRedemption(connection, logData) {
  const {
    couponId,
    userId,
    campaignId,
    status,
    ipAddress,
    userAgent,
    deviceFingerprint,
    locationData,
    discountApplied = null,
    transactionId = null,
    failureReason = null
  } = logData;

  await connection.query(
    `INSERT INTO redemption_logs 
     (coupon_id, user_id, campaign_id, redemption_status, ip_address, user_agent, 
      device_fingerprint, location_data, discount_applied, transaction_id, failure_reason)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      couponId,
      userId,
      campaignId,
      status,
      ipAddress,
      userAgent,
      deviceFingerprint,
      locationData ? JSON.stringify(locationData) : null,
      discountApplied,
      transactionId,
      failureReason
    ]
  );
}

// Legacy support
export const getRedemptions = async (req, res) => {
  return getRedemptionHistory(req, res);
};
