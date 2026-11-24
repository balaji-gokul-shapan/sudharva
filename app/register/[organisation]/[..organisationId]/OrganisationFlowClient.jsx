"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import RegisterForm from "@/components/auth/RegisterForm";
import StepperForm from "@/components/registration/StepperForm";

export default function OrganisationFlowClient() {
  const [isAuthenticated, setIsAuthenticated] = React.useState(() => {
    if (typeof window === "undefined") return false;

    return Boolean(window.localStorage.getItem("auth.accessToken"));
  });
  const [identifier, setIdentifier] = useState("");
  const [isCorporate, setIsCorporate] = useState({
    isOrganisation: true,
    orgData: null,
  });

  return (
    <div className="relative">
      <AnimatePresence mode="wait" initial={false}>
        {!isAuthenticated && (
          <motion.div
            key="login"
            initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -32, scale: 0.97, filter: "blur(8px)" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <RegisterForm
              isAuthenticated={isAuthenticated}
              setIsAuthenticated={setIsAuthenticated}
              setIdentifier={setIdentifier}
              identifier={identifier}
              isCorporate={isCorporate}
              setIsCorporate={setIsCorporate}
            />
          </motion.div>
        )}

        {isAuthenticated && (
          <motion.div
            key="register-stepper"
            initial={{ opacity: 0, y: 40, scale: 0.97, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.p
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.4 }}
              className="mx-auto mb-6 flex w-fit items-center gap-2 rounded-full border border-success/40 bg-success/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-success"
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" />
              Signed in - complete your registration
            </motion.p>
            <StepperForm
              identifier={identifier}
              setIdentifier={setIdentifier}
              isCorporate={isCorporate}
              setIsCorporate={setIsCorporate}
              isOrganisationRoute
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
