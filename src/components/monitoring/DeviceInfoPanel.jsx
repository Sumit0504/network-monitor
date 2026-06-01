import React from "react";

import {
  Server,
  Cpu,
  MapPin,
  Power,
  Fan
} from "lucide-react";

export default function DeviceInfoPanel({

  switchData,

  latestHealth

}) {

  return (

    <div className="glass-panel rounded-xl p-6">

      {/* HEADER */}

      <div className="mb-6">

        <h2 className="text-lg font-semibold text-white">

          Device Information

        </h2>

        <p className="text-xs text-muted-foreground mt-1">

          Hardware and operational details

        </p>

      </div>

      {/* GRID */}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

        {/* MODEL */}

        <div className="bg-secondary/30 rounded-xl p-4 border border-border/20">

          <div className="flex items-center gap-2 mb-2">

            <Server className="w-4 h-4 text-cyan-400" />

            <p className="text-xs text-muted-foreground uppercase">

              Model

            </p>

          </div>

          <p className="text-sm font-semibold text-white">

            {switchData?.model || "--"}

          </p>

        </div>

        {/* FIRMWARE */}

        <div className="bg-secondary/30 rounded-xl p-4 border border-border/20">

          <div className="flex items-center gap-2 mb-2">

            <Cpu className="w-4 h-4 text-green-400" />

            <p className="text-xs text-muted-foreground uppercase">

              Firmware

            </p>

          </div>

          <p className="text-sm font-semibold text-white">

            {switchData?.firmware_version || "--"}

          </p>

        </div>

        {/* LOCATION */}

        <div className="bg-secondary/30 rounded-xl p-4 border border-border/20">

          <div className="flex items-center gap-2 mb-2">

            <MapPin className="w-4 h-4 text-yellow-400" />

            <p className="text-xs text-muted-foreground uppercase">

              Location

            </p>

          </div>

          <p className="text-sm font-semibold text-white">

            {switchData?.location || "--"}

          </p>

        </div>

        {/* UPTIME */}

        <div className="bg-secondary/30 rounded-xl p-4 border border-border/20">

          <div className="flex items-center gap-2 mb-2">

            <Power className="w-4 h-4 text-cyan-400" />

            <p className="text-xs text-muted-foreground uppercase">

              Uptime

            </p>

          </div>

          <p className="text-sm font-semibold text-white">

            {switchData?.uptime || "--"}

          </p>

        </div>

        {/* FAN */}

        <div className="bg-secondary/30 rounded-xl p-4 border border-border/20">

          <div className="flex items-center gap-2 mb-2">

            <Fan className="w-4 h-4 text-red-400" />

            <p className="text-xs text-muted-foreground uppercase">

              Fan Status

            </p>

          </div>

          <p className="text-sm font-semibold text-white">

            {latestHealth?.fan_status || "--"}

          </p>

        </div>

        {/* POWER */}

        <div className="bg-secondary/30 rounded-xl p-4 border border-border/20">

          <div className="flex items-center gap-2 mb-2">

            <Power className="w-4 h-4 text-green-400" />

            <p className="text-xs text-muted-foreground uppercase">

              Power

            </p>

          </div>

          <p className="text-sm font-semibold text-white">

            {latestHealth?.power_status || "NORMAL"}

          </p>

        </div>

      </div>

    </div>
  );
}