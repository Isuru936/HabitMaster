import { createClient } from '@supabase/supabase-js';
import type { Express, RequestHandler } from 'express';
import session from 'express-session';
import connectPg from 'connect-pg-simple';
import { env } from './env';
import type { AuthenticatedUser } from './types/user'; // ← Import centralized type

// Remove duplicate interface declaration - use centralized one

// Use centralized environment variables
export const supabase = createClient(env.supabaseUrl, env.supabaseKey);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week

  const pgStore = connectPg(session); // ← Now works with ES modules
  
  const sessionStore = new pgStore({
    conString: env.dbUrl,
    createTableIfMissing: true,
    ttl: sessionTtl,
    tableName: "sessions",
  });

  return session({
    secret: env.sessionSecret, // ← Use centralized env
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: env.nodeEnv === 'production',
      maxAge: sessionTtl,
    },
  });
}

export async function setupAuth(app: Express) {
  app.use(getSession());

  // Auth routes
  app.post('/api/auth/signup', async (req, res) => {
    try {
      const { email, password, firstName, lastName } = req.body;
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
          }
        }
      });

      if (error) {
        return res.status(400).json({ error: error.message });
      }

      if (data.user) {
        (req.session as any).user = data.user;
      }

      res.json({ user: data.user, session: data.session });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(500).json({ error: errorMessage });
    }
  });

  app.post('/api/auth/signin', async (req, res) => {
    try {
      const { email, password } = req.body;
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return res.status(400).json({ error: error.message });
      }

      if (data.user) {
        (req.session as any).user = data.user;
      }

      res.json({ user: data.user, session: data.session });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(500).json({ error: errorMessage });
    }
  });

  app.post('/api/auth/signout', async (req, res) => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        return res.status(400).json({ error: error.message });
      }

      req.session.destroy(() => {
        res.json({ success: true });
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(500).json({ error: errorMessage });
    }
  });

  app.get('/auth/callback', async (req, res) => {
    try {
      const { access_token, refresh_token } = req.query;
      
      if (access_token) {
        // Verify the token
        const { data: { user }, error } = await supabase.auth.getUser(access_token as string);
        
        if (error || !user) {
          return res.status(400).json({ error: 'Invalid verification token' });
        }
  
        // Store session
        (req.session as any).user = user;
        (req.session as any).access_token = access_token;
        (req.session as any).refresh_token = refresh_token;
  
        // Return success page
        res.send(`
          <html>
            <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
              <h2>✅ Email Verified Successfully!</h2>
              <p>Your HabitLoop account has been verified.</p>
              <p><strong>User:</strong> ${user.email}</p>
              <p><strong>Status:</strong> Email verified</p>
              <hr>
              <h3>🚀 Test Your ML System</h3>
              <p>Your access token: <code>${(access_token as string).substring(0, 20)}...</code></p>
              <p>Use this token for API testing</p>
              <script>
                // Auto-copy token to clipboard
                navigator.clipboard.writeText('${access_token}');
                console.log('Access token copied to clipboard');
              </script>
            </body>
          </html>
        `);
      } else {
        res.status(400).json({ error: 'No access token provided' });
      }
    } catch (error) {
      console.error('Auth callback error:', error);
      res.status(500).json({ error: 'Authentication callback failed' });
    }
  });


  app.get('/api/auth/user', async (req, res) => {
    try {
      const sessionUser = (req.session as any).user;
      if (!sessionUser) {
        return res.status(401).json({ error: 'No active session' });
      }

      const { data: { user }, error } = await supabase.auth.getUser(sessionUser.access_token);
      if (error || !user) {
        return res.status(401).json({ error: 'Invalid session' });
      }

      res.json(user);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(500).json({ error: errorMessage });
    }
  });

  app.get('/api/auth/google', async (req, res) => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${req.protocol}://${req.get('host')}/api/auth/callback`
        }
      });

      if (error) {
        return res.status(400).json({ error: error.message });
      }

      res.redirect(data.url);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      res.status(500).json({ error: errorMessage });
    }
  });

  app.get('/api/auth/callback', async (req, res) => {
    try {
      const { code } = req.query;
      if (code) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code as string);
        if (error) {
          return res.redirect('/?error=auth_failed');
        }

        if (data.user) {
          (req.session as any).user = data.user;
        }
      }
      res.redirect('/');
    } catch (error) {
      res.redirect('/?error=auth_failed');
    }
  });

  app.get('/api/login', (_req, res) => {
    res.redirect('/api/auth/google');
  });

  app.get('/api/logout', (_req, res) => {
    res.redirect('/api/auth/signout');
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  try {
    const sessionUser = (req.session as any).user;
    if (!sessionUser || !sessionUser.access_token) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { data: { user }, error } = await supabase.auth.getUser(sessionUser.access_token);
    if (error || !user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // ✅ Fixed: Proper type mapping for Supabase user
    req.user = {
      id: user.id,
      email: user.email || null, // ← Handle Supabase undefined -> null conversion
      role: null, // Supabase users don't have role by default
      level: null,
      xp: null,
      firstName: user.user_metadata?.first_name || null,
      lastName: user.user_metadata?.last_name || null
    } as AuthenticatedUser;
    
    next();
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Authentication failed';
    res.status(401).json({ message: errorMessage });
  }
};
