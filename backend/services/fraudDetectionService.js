// backend/services/fraudDetectionService.js
import pool from '../db.js';

/**
 * Fraud Detection Service for Coupon Redemption
 * Implements multiple fraud detection strategies
 */

/**
 * Check for duplicate redemption attempts
 * Story 2: Prevent duplicate redemptions
 */
export const checkDuplicateRedemption = async (couponId) => {
  try {
    const [rows] = await pool.query(
      `SELECT COUNT(*) as count FROM redemption_logs 
       WHERE coupon_id = ? AND redemption_status = 'success'`,
      [couponId]
    );
    return rows[0].count > 0;
  } catch (error) {
    console.error('Error checking duplicate redemption:', error);
    return false;
  }
};

/**
 * Detect suspicious patterns from same user/IP/device
 * Story 4: Detect fraudulent patterns
 */
export const detectSuspiciousPattern = async (userId, ipAddress, deviceFingerprint, timeWindow = 60) => {
  try {
    const [attemptsByUser] = await pool.query(
      `SELECT COUNT(*) as count FROM redemption_logs 
       WHERE user_id = ? AND redeemed_at > DATE_SUB(NOW(), INTERVAL ? MINUTE)`,
      [userId, timeWindow]
    );

    const [attemptsByIP] = await pool.query(
      `SELECT COUNT(*) as count FROM redemption_logs 
       WHERE ip_address = ? AND redeemed_at > DATE_SUB(NOW(), INTERVAL ? MINUTE)`,
      [ipAddress, timeWindow]
    );

    const [attemptsByDevice] = deviceFingerprint ? await pool.query(
      `SELECT COUNT(*) as count FROM redemption_logs 
       WHERE device_fingerprint = ? AND redeemed_at > DATE_SUB(NOW(), INTERVAL ? MINUTE)`,
      [deviceFingerprint, timeWindow]
    ) : [[{ count: 0 }]];

    const suspiciousThreshold = 5; // Max redemptions per hour
    
    return {
      isSuspicious: attemptsByUser[0].count >= suspiciousThreshold || 
                    attemptsByIP[0].count >= suspiciousThreshold || 
                    attemptsByDevice[0].count >= suspiciousThreshold,
      userAttempts: attemptsByUser[0].count,
      ipAttempts: attemptsByIP[0].count,
      deviceAttempts: attemptsByDevice[0].count
    };
  } catch (error) {
    console.error('Error detecting suspicious pattern:', error);
    return { isSuspicious: false, userAttempts: 0, ipAttempts: 0, deviceAttempts: 0 };
  }
};

/**
 * Calculate risk score based on multiple factors
 * Returns score from 0-100
 */
export const calculateRiskScore = async (userId, ipAddress, deviceFingerprint) => {
  let riskScore = 0;

  try {
    // Check previous fraud attempts from this user
    if (userId) {
      const [userFraud] = await pool.query(
        `SELECT COUNT(*) as count FROM fraud_attempts WHERE user_id = ?`,
        [userId]
      );
      riskScore += Math.min(userFraud[0].count * 10, 30);
    }

    // Check IP reputation
    const [ipFraud] = await pool.query(
      `SELECT COUNT(*) as count FROM fraud_attempts WHERE ip_address = ?`,
      [ipAddress]
    );
    riskScore += Math.min(ipFraud[0].count * 5, 20);

    // Check device fingerprint
    if (deviceFingerprint) {
      const [deviceFraud] = await pool.query(
        `SELECT COUNT(*) as count FROM fraud_attempts WHERE device_fingerprint = ?`,
        [deviceFingerprint]
      );
      riskScore += Math.min(deviceFraud[0].count * 8, 25);
    }

    // Check recent failed attempts
    const [recentFails] = await pool.query(
      `SELECT COUNT(*) as count FROM redemption_logs 
       WHERE (user_id = ? OR ip_address = ?) 
       AND redemption_status IN ('failed', 'invalid', 'expired')
       AND redeemed_at > DATE_SUB(NOW(), INTERVAL 24 HOUR)`,
      [userId, ipAddress]
    );
    riskScore += Math.min(recentFails[0].count * 3, 25);

    return Math.min(riskScore, 100);
  } catch (error) {
    console.error('Error calculating risk score:', error);
    return 0;
  }
};

/**
 * Log fraud attempt
 * Story 3: Log redemption attempts for audit
 */
export const logFraudAttempt = async (fraudData) => {
  try {
    const { userId, couponId, fraudType, ipAddress, deviceFingerprint, userAgent, attemptDetails, riskScore } = fraudData;
    
    const blocked = riskScore >= 70; // Auto-block high-risk attempts

    await pool.query(
      `INSERT INTO fraud_attempts 
       (user_id, coupon_id, fraud_type, ip_address, device_fingerprint, user_agent, attempt_details, risk_score, blocked)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, couponId, fraudType, ipAddress, deviceFingerprint, userAgent, 
       JSON.stringify(attemptDetails), riskScore, blocked]
    );

    return { blocked, riskScore };
  } catch (error) {
    console.error('Error logging fraud attempt:', error);
    throw error;
  }
};

/**
 * Check rate limiting
 * Prevent brute force code guessing
 */
export const checkRateLimit = async (ipAddress, limit = 10, windowMinutes = 5) => {
  try {
    const [attempts] = await pool.query(
      `SELECT COUNT(*) as count FROM redemption_logs 
       WHERE ip_address = ? AND redeemed_at > DATE_SUB(NOW(), INTERVAL ? MINUTE)`,
      [ipAddress, windowMinutes]
    );

    const isLimited = attempts[0].count >= limit;
    
    if (isLimited) {
      await logFraudAttempt({
        userId: null,
        couponId: null,
        fraudType: 'rate_limit',
        ipAddress,
        deviceFingerprint: null,
        userAgent: null,
        attemptDetails: { attempts: attempts[0].count, limit, windowMinutes },
        riskScore: 50
      });
    }

    return {
      isLimited,
      attempts: attempts[0].count,
      remaining: Math.max(0, limit - attempts[0].count)
    };
  } catch (error) {
    console.error('Error checking rate limit:', error);
    return { isLimited: false, attempts: 0, remaining: limit };
  }
};

/**
 * Get fraud statistics for admin dashboard
 */
export const getFraudStatistics = async (startDate = null, endDate = null) => {
  try {
    let dateFilter = '';
    const params = [];

    if (startDate && endDate) {
      dateFilter = 'WHERE detected_at BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }

    const [stats] = await pool.query(
      `SELECT 
        fraud_type,
        COUNT(*) as total_attempts,
        SUM(CASE WHEN blocked = 1 THEN 1 ELSE 0 END) as blocked_attempts,
        AVG(risk_score) as avg_risk_score
       FROM fraud_attempts
       ${dateFilter}
       GROUP BY fraud_type`,
      params
    );

    const [totalBlocked] = await pool.query(
      `SELECT COUNT(*) as total FROM fraud_attempts WHERE blocked = 1 ${dateFilter}`,
      params
    );

    return {
      byType: stats,
      totalBlocked: totalBlocked[0].total
    };
  } catch (error) {
    console.error('Error getting fraud statistics:', error);
    return { byType: [], totalBlocked: 0 };
  }
};

/**
 * Validate coupon eligibility
 * Story 1 & 5: Validate coupon and handle expired/invalid coupons
 */
export const validateCouponEligibility = async (couponId) => {
  try {
    const [coupon] = await pool.query(
      `SELECT c.*, camp.status as campaign_status, camp.end_date as campaign_end_date
       FROM coupons c
       LEFT JOIN campaigns camp ON c.campaign_id = camp.id
       WHERE c.id = ?`,
      [couponId]
    );

    if (!coupon || coupon.length === 0) {
      return {
        valid: false,
        reason: 'invalid',
        message: 'Coupon code not found'
      };
    }

    const couponData = coupon[0];

    // Check if already redeemed
    if (couponData.is_used || couponData.status === 'redeemed') {
      return {
        valid: false,
        reason: 'duplicate',
        message: 'This coupon has already been redeemed'
      };
    }

    // Check if expired
    const now = new Date();
    if (new Date(couponData.expiry_date) < now) {
      return {
        valid: false,
        reason: 'expired',
        message: `This coupon expired on ${new Date(couponData.expiry_date).toLocaleDateString()}`
      };
    }

    // Check campaign status
    if (couponData.campaign_status !== 'active') {
      return {
        valid: false,
        reason: 'invalid',
        message: 'This campaign is no longer active'
      };
    }

    // Check if revoked
    if (couponData.status === 'revoked') {
      return {
        valid: false,
        reason: 'invalid',
        message: 'This coupon has been revoked'
      };
    }

    return {
      valid: true,
      coupon: couponData,
      message: 'Coupon is valid and ready to redeem'
    };
  } catch (error) {
    console.error('Error validating coupon eligibility:', error);
    return {
      valid: false,
      reason: 'error',
      message: 'Error validating coupon'
    };
  }
};

export default {
  checkDuplicateRedemption,
  detectSuspiciousPattern,
  calculateRiskScore,
  logFraudAttempt,
  checkRateLimit,
  getFraudStatistics,
  validateCouponEligibility
};
