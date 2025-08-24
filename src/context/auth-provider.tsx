
"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { collection, query, where, getDocs, addDoc, or, updateDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { User, Referral } from "@/lib/types";


interface AuthState {
  user: User | null;
  loading: boolean;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
  login: (mobileNo: string, passwordOrCode: string) => Promise<{success: boolean, message: string}>;
  register: (userData: Omit<User, 'id' | 'referralCode' | 'winnings' | 'funds' | 'matchesWon' | 'status' | 'createdAt' | 'profilePicture'> & { referralCode?: string }) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

// Helper function to generate a random referral code
const generateReferralCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    try {
      const storedUser = sessionStorage.getItem("user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from sessionStorage", error);
      sessionStorage.removeItem("user");
    } finally {
      setLoading(false);
    }
  }, []);
  
  // This effect updates sessionStorage when user state changes
  useEffect(() => {
    if (user) {
        sessionStorage.setItem("user", JSON.stringify(user));
    } else {
        sessionStorage.removeItem("user");
    }
  }, [user]);

  const login = async (mobileNo: string, passwordOrCode: string): Promise<{success: boolean, message: string}> => {
    setLoading(true);
    try {
       // Hardcoded admin check
      if (mobileNo === '03131448670' && passwordOrCode === 'rehmahadi41') {
        const adminUser: User = {
          id: 'admin',
          fullName: 'Admin',
          inGameName: 'Admin',
          uid: 'admin',
          mobileNo: '03131448670',
          referralCode: 'ADMIN',
          winnings: 0,
          funds: 0,
          matchesWon: 0,
          status: 'active' as const,
          createdAt: new Date().toISOString(),
        };
        setUser(adminUser);
        router.push("/admin");
        return { success: true, message: "Admin Login Successful" };
      }
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("mobileNo", "==", `+92${mobileNo}`), where("password", "==", passwordOrCode));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const userDoc = querySnapshot.docs[0];
        const userData = { id: userDoc.id, ...userDoc.data() } as User;

        if (userData.status !== 'active') {
           return { success: false, message: `Your account is currently ${userData.status}. Please contact support.` };
        }

        setUser(userData);
        router.push("/tournaments");
        return { success: true, message: "Login Successful" };
      }
      return { success: false, message: "Invalid mobile number or password." };
    } catch (e) {
      console.error("Login failed: ", e);
      return { success: false, message: "An error occurred during login." };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData: Omit<User, 'id' | 'referralCode' | 'winnings' | 'funds' | 'matchesWon' | 'status' | 'createdAt' | 'profilePicture'> & { referralCode?: string }): Promise<boolean> => {
     setLoading(true);
    try {
      const usersRef = collection(db, "users");
      // Add +92 prefix for consistency
      const fullMobileNo = `+92${userData.mobileNo}`;

      // Check if user with this mobile number or in-game name already exists.
      const q = query(usersRef, or(where("mobileNo", "==", fullMobileNo), where("inGameName", "==", userData.inGameName)));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        console.error("User with this mobile number or in-game name already exists.");
        return false;
      }
      
      let referrer: User | null = null;
      let referredByString: string | undefined = undefined;
      if (userData.referralCode) {
        const referrerQuery = query(usersRef, where("referralCode", "==", userData.referralCode));
        const referrerSnapshot = await getDocs(referrerQuery);
        if (!referrerSnapshot.empty) {
            referrer = { id: referrerSnapshot.docs[0].id, ...referrerSnapshot.docs[0].data() } as User;
            referredByString = referrer.fullName;
        }
      }

        const newUser: Omit<User, 'id'> = {
            fullName: userData.fullName,
            inGameName: userData.inGameName,
            uid: userData.uid,
            password: userData.password,
            mobileNo: fullMobileNo,
            referralCode: generateReferralCode(),
            winnings: 0,
            funds: 0,
            matchesWon: 0,
            status: 'active',
            createdAt: new Date().toISOString(),
            profilePicture: '',
            referredBy: referredByString,
        };

        const docRef = await addDoc(collection(db, "users"), newUser);
        
        const userWithId = { ...newUser, id: docRef.id };

        if (referrer) {
             const referralData: Omit<Referral, 'id'> = {
                referrerId: referrer.id,
                referrerInfo: {
                    fullName: referrer.fullName,
                    mobileNo: referrer.mobileNo,
                    inGameName: referrer.inGameName,
                    uid: referrer.uid
                },
                newUserId: userWithId.id,
                newUserInfo: {
                    fullName: userWithId.fullName,
                    inGameName: userWithId.inGameName,
                    mobileNo: userWithId.mobileNo,
                    uid: userWithId.uid,
                },
                status: 'pending',
                createdAt: new Date().toISOString(),
            };
            await addDoc(collection(db, "referrals"), referralData);
        }

        setUser(userWithId);
        router.push("/tournaments");
        return true;
    } catch(e) {
      console.error("Registration failed: ", e);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    router.push("/auth/login");
  };

  return (
    <AuthContext.Provider value={{ user, loading, setUser, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
