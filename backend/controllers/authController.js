const jwt = require('jsonwebtoken');
const { User, AuditLog } = require('../models');
const { logAudit } = require('../utils/auditLogger');

class AuthController {
  // Register new user
  async register(req, res) {
    try {
      const { fullName, email, password, role, department, phone } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User with this email already exists'
        });
      }

      // Create new user
      const user = await User.create({
        fullName,
        email,
        password,
        role: role || 'reporter',
        department,
        phone
      });

      // Log audit
      await logAudit({
        userId: user.id,
        action: 'create',
        resource: 'user',
        resourceId: user.id,
        details: { email, role: user.role },
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      // Generate JWT token
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE }
      );

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: user.toSafeObject(),
          token
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({
        success: false,
        message: 'Error registering user',
        error: error.message
      });
    }
  }

  // Login user
  async login(req, res) {
    try {
      const { email, password } = req.body;

      // Find user
      const user = await User.findOne({ where: { email } });
      if (!user) {
        await logAudit({
          action: 'login',
          resource: 'user',
          details: { email, reason: 'User not found' },
          ipAddress: req.ip,
          userAgent: req.get('user-agent'),
          status: 'failure'
        });

        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      // Check if user is active
      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          message: 'Account is deactivated. Please contact administrator.'
        });
      }

      // Verify password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        await logAudit({
          userId: user.id,
          action: 'login',
          resource: 'user',
          resourceId: user.id,
          details: { email, reason: 'Invalid password' },
          ipAddress: req.ip,
          userAgent: req.get('user-agent'),
          status: 'failure'
        });

        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      // Generate JWT token
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE }
      );

      // Log successful login
      await logAudit({
        userId: user.id,
        action: 'login',
        resource: 'user',
        resourceId: user.id,
        details: { email },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
        status: 'success'
      });

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: user.toSafeObject(),
          token
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Error logging in',
        error: error.message
      });
    }
  }

  // Get current user profile
  async getProfile(req, res) {
    try {
      const user = await User.findByPk(req.user.id);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.json({
        success: true,
        data: user.toSafeObject()
      });
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching profile',
        error: error.message
      });
    }
  }

  // Update user profile
  async updateProfile(req, res) {
    try {
      const { fullName, department, phone } = req.body;
      const user = await User.findByPk(req.user.id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Update allowed fields
      if (fullName) user.fullName = fullName;
      if (department) user.department = department;
      if (phone) user.phone = phone;

      await user.save();

      await logAudit({
        userId: user.id,
        action: 'update',
        resource: 'user',
        resourceId: user.id,
        details: { fullName, department, phone },
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: user.toSafeObject()
      });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating profile',
        error: error.message
      });
    }
  }

  // Change password
  async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;
      const user = await User.findByPk(req.user.id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      // Verify current password
      const isPasswordValid = await user.comparePassword(currentPassword);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Current password is incorrect'
        });
      }

      // Update password
      user.password = newPassword;
      await user.save();

      await logAudit({
        userId: user.id,
        action: 'update',
        resource: 'user',
        resourceId: user.id,
        details: { action: 'password_change' },
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      res.json({
        success: true,
        message: 'Password changed successfully'
      });
    } catch (error) {
      console.error('Change password error:', error);
      res.status(500).json({
        success: false,
        message: 'Error changing password',
        error: error.message
      });
    }
  }

  // Logout (client-side token removal, but we log it)
  async logout(req, res) {
    try {
      await logAudit({
        userId: req.user.id,
        action: 'logout',
        resource: 'user',
        resourceId: req.user.id,
        ipAddress: req.ip,
        userAgent: req.get('user-agent')
      });

      res.json({
        success: true,
        message: 'Logged out successfully'
      });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({
        success: false,
        message: 'Error logging out',
        error: error.message
      });
    }
  }
}

module.exports = new AuthController();
