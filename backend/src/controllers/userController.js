import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { hashPassword, comparePassword, generateToken, generateRandomPassword } from '../utils/auth.js';

// NOTE: Public signup is NOT ALLOWED per specifications
// Only Admins can create accounts via createUser() function
// The signup function is kept for reference but NOT EXPOSED via routes

/* DEPRECATED - Public signup function (DO NOT USE)
export const signup = async (req, res) => {
  return res.status(403).json({ error: 'Public registration is not allowed. Contact your administrator.' });
};
*/

// Admin creates a new user (with temporary password)
export const createUser = async (req, res) => {
  try {
    const { email, fullName, role, supervisorId } = req.body;

    // Validate required fields
    if (!email || !fullName || !role) {
      return res.status(400).json({ error: 'Email, fullName, and role are required' });
    }

    // Check if user already exists
    const existingUser = await db.select().from(users).where(eq(users.email, email));
    if (existingUser.length > 0) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Generate temporary password
    const tempPassword = generateRandomPassword();
    const hashedPassword = await hashPassword(tempPassword);

    // Create user
    const [newUser] = await db.insert(users).values({
      email,
      fullName,
      password: hashedPassword,
      role,
      supervisorId: supervisorId || null,
    }).returning();

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: newUser.id,
        email: newUser.email,
        fullName: newUser.fullName,
        role: newUser.role,
      },
      temporaryPassword: tempPassword,
      note: 'Share this temporary password with the user. They should change it on first login.',
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
};

// Get all users
export const getAllUsers = async (req, res) => {
  try {
    const allUsers = await db.select({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      role: users.role,
      supervisorId: users.supervisorId,
      isActive: users.isActive,
      createdAt: users.createdAt,
    }).from(users).orderBy(desc(users.createdAt));

    res.json(allUsers);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

// Get user by ID
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const [user] = await db.select({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      role: users.role,
      supervisorId: users.supervisorId,
      isActive: users.isActive,
      createdAt: users.createdAt,
    }).from(users).where(eq(users.id, parseInt(id)));

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
};

// Update user role and supervisor
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { role, supervisorId, fullName } = req.body;

    const [updatedUser] = await db.update(users)
      .set({
        role: role || undefined,
        supervisorId: supervisorId || undefined,
        fullName: fullName || undefined,
        updatedAt: new Date(),
      })
      .where(eq(users.id, parseInt(id)))
      .returning();

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'User updated successfully',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        fullName: updatedUser.fullName,
        role: updatedUser.role,
        supervisorId: updatedUser.supervisorId,
      },
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
};

// Reset user password (admin only)
export const resetUserPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const newPassword = generateRandomPassword();
    const hashedPassword = await hashPassword(newPassword);

    const [updatedUser] = await db.update(users)
      .set({
        password: hashedPassword,
        updatedAt: new Date(),
      })
      .where(eq(users.id, parseInt(id)))
      .returning();

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Password reset successfully',
      temporaryPassword: newPassword,
      note: 'Share this temporary password with the user. They should change it on first login.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Failed to reset password' });
  }
};

// Deactivate user
export const deactivateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const [updatedUser] = await db.update(users)
      .set({
        isActive: false,
        updatedAt: new Date(),
      })
      .where(eq(users.id, parseInt(id)))
      .returning();

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deactivated successfully' });
  } catch (error) {
    console.error('Deactivate user error:', error);
    res.status(500).json({ error: 'Failed to deactivate user' });
  }
};

// User login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const [user] = await db.select().from(users).where(eq(users.email, email));

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(401).json({ error: 'Account is deactivated' });
    }

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user.id, user.role);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

// Get operators assigned to a supervisor
export const getSupervisorOperators = async (req, res) => {
  try {
    const { supervisorId } = req.params;

    const operators = await db.select({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      role: users.role,
    }).from(users).where(eq(users.supervisorId, parseInt(supervisorId)));

    res.json(operators);
  } catch (error) {
    console.error('Get operators error:', error);
    res.status(500).json({ error: 'Failed to fetch operators' });
  }
};
