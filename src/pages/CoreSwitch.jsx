import React from "react";

import {
  Server
} from "lucide-react";

import { motion } from "framer-motion";

export default function CoreSwitch() {

  return (

    <div className="space-y-6">

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >

        <h2 className="text-xl font-bold text-foreground flex items-center gap-3">

          <Server className="w-6 h-6 text-primary" />

          Core Switch

        </h2>

        <p className="text-sm text-muted-foreground mt-1">

          Core switch monitoring will be connected to Flask APIs later.

        </p>

      </motion.div>

      <div className="glass-panel rounded-xl p-8 text-center text-muted-foreground text-sm">

        No core switch data available yet.

      </div>

    </div>
  );
}