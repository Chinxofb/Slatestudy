import { createContext, useContext, useEffect, useState } from "react";
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import type { UserProfile, Theme } from "@shared/schema";

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  updateTheme: (theme: Theme) => Promise<void>;
  setUserProfile: (profile: ((prev: UserProfile | null) => UserProfile | null) | UserProfile | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Listen to auth state changes
  useEffect(() => {
    let isMounted = true;
    
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!isMounted) return;
      
      setUser(user);
      
      if (user) {
        // Fetch user profile from Firestore
        getDoc(doc(db, "users", user.uid))
          .then((userDoc) => {
            if (isMounted && userDoc.exists()) {
              setUserProfile(userDoc.data() as UserProfile);
            }
          })
          .catch((error) => {
            // If there's an error fetching profile, just continue without it
            console.error("Error fetching user profile:", error);
          });
      } else {
        setUserProfile(null);
      }
      
      if (isMounted) {
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const calculateLoginStreak = (lastLoginDate: string | undefined, newLoginDate: string): { streak: number } => {
    const today = newLoginDate;
    
    if (!lastLoginDate) {
      return { streak: 1 };
    }

    const lastDate = new Date(lastLoginDate);
    const todayDate = new Date(today);
    
    // Reset to start of day for comparison
    lastDate.setHours(0, 0, 0, 0);
    todayDate.setHours(0, 0, 0, 0);
    
    const diffTime = todayDate.getTime() - lastDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    // If logged in today, keep streak
    if (diffDays === 0) {
      return { streak: 1 };
    }
    
    // If logged in yesterday, increment streak
    if (diffDays === 1) {
      return { streak: 2 };
    }
    
    // If more than 1 day has passed, reset streak
    return { streak: 1 };
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Create user profile in Firestore
    const today = new Date().toISOString().split("T")[0];
    const profile: UserProfile = {
      id: user.uid,
      email: user.email!,
      displayName,
      theme: "dark",
      createdAt: Date.now(),
      lastLogin: Date.now(),
      loginStreak: 1,
      lastLoginDate: today,
    };

    await setDoc(doc(db, "users", user.uid), profile);
    setUserProfile(profile);
  };

  const signIn = async (email: string, password: string) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Get current user profile to calculate streak
    const userDocRef = doc(db, "users", user.uid);
    const userDocSnap = await getDoc(userDocRef);
    
    const today = new Date().toISOString().split("T")[0];
    const oldProfile = userDocSnap.exists() ? (userDocSnap.data() as UserProfile) : null;
    const { streak } = calculateLoginStreak(oldProfile?.lastLoginDate, today);

    // Update last login and streak
    await setDoc(
      userDocRef,
      { 
        lastLogin: Date.now(),
        loginStreak: streak,
        lastLoginDate: today,
      },
      { merge: true }
    );
  };

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const userCredential = await signInWithPopup(auth, provider);
    const user = userCredential.user;

    // Check if user profile exists, if not create it
    const userDocRef = doc(db, "users", user.uid);
    const userDocSnap = await getDoc(userDocRef);

    const today = new Date().toISOString().split("T")[0];

    if (!userDocSnap.exists()) {
      // Create user profile for new users
      const profile: UserProfile = {
        id: user.uid,
        email: user.email!,
        displayName: user.displayName || "User",
        theme: "dark",
        createdAt: Date.now(),
        lastLogin: Date.now(),
        loginStreak: 1,
        lastLoginDate: today,
      };
      await setDoc(userDocRef, profile);
      setUserProfile(profile);
    } else {
      // Update last login and streak for existing users
      const oldProfile = userDocSnap.data() as UserProfile;
      const { streak } = calculateLoginStreak(oldProfile?.lastLoginDate, today);
      
      await setDoc(
        userDocRef,
        { 
          lastLogin: Date.now(),
          loginStreak: streak,
          lastLoginDate: today,
        },
        { merge: true }
      );
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    setUserProfile(null);
  };

  const updateTheme = async (theme: Theme) => {
    if (!user) return;

    const userDocRef = doc(db, "users", user.uid);
    await setDoc(userDocRef, { theme }, { merge: true });
    
    setUserProfile((prev) => prev ? { ...prev, theme } : null);
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, signUp, signIn, signInWithGoogle, signOut, updateTheme, setUserProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
