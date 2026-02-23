import {createClerkClient, verifyToken} from '@clerk/backend';

const clerk = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY,
});

export async function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
 console.log(token);
  if (!token) {
    console.log("no token");
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    console.log("test");
    const session = await verifyToken(token, {
      secretKey: process.env.CLERK_SECRET_KEY
    });
    req.clerkUserId = session.sub;
    //console.log(req.clerkUserId);
    next();
  } catch (err) {
    console.error("Token verification failed:", err);
    return res.status(401).json({ message: 'Invalid token' });
  }
}
