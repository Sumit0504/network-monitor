import React, {

  useState,
  useEffect

} from "react";

import {

  Settings as SettingsIcon,
  Save,
  Thermometer,
  Plus,
  Trash,
  Network

} from "lucide-react";

import { Input } from "@/components/ui/input";

import { Label } from "@/components/ui/label";

import { Button } from "@/components/ui/button";

import { motion } from "framer-motion";

export default function Settings() {

  // =====================================================
  // STATE
  // =====================================================

  const [formData, setFormData] = useState({

    polling_interval: 60,

    temp_warning_threshold: 45,

    temp_critical_threshold: 55,
  });

  const [ipInput, setIpInput] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const handleAddSwitch = async () => {
    const trimmedIp = ipInput.trim();
    if (!trimmedIp) {
      alert("Please enter an IP address");
      return;
    }
    setActionLoading(true);
    try {
      const response = await fetch("/api/switches/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ip_address: trimmedIp }),
      });
      const data = await response.json();
      if (response.ok) {
        alert(data.message || "Switch added successfully");
        setIpInput("");
      } else {
        alert(data.error || "Failed to add switch");
      }
    } catch (err) {
      console.error(err);
      alert("Server error adding switch");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveSwitch = async () => {
    const trimmedIp = ipInput.trim();
    if (!trimmedIp) {
      alert("Please enter an IP address");
      return;
    }
    if (!confirm(`Are you sure you want to remove switch ${trimmedIp}? This will delete all its historical health data, logs, alerts, and ports.`)) {
      return;
    }
    setActionLoading(true);
    try {
      const response = await fetch("/api/switches/remove", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ip_address: trimmedIp }),
      });
      const data = await response.json();
      if (response.ok) {
        alert(data.message || "Switch removed successfully");
        setIpInput("");
      } else {
        alert(data.error || "Failed to remove switch");
      }
    } catch (err) {
      console.error(err);
      alert("Server error removing switch");
    } finally {
      setActionLoading(false);
    }
  };

  // =====================================================
  // FETCH SETTINGS
  // =====================================================

  useEffect(() => {

    const fetchSettings = async () => {

      try {

        const response = await fetch(

          "/api/settings"
        );

        const data = await response.json();

        setFormData({

          polling_interval:
            data.polling_interval || 60,

          temp_warning_threshold:
            data.temp_warning_threshold || 45,

          temp_critical_threshold:
            data.temp_critical_threshold || 55,
        });

      } catch (err) {

        console.error(err);
      }
    };

    fetchSettings();

  }, []);

  // =====================================================
  // HANDLE CHANGE
  // =====================================================

  const handleChange = (field, value) => {

    setFormData((prev) => ({

      ...prev,

      [field]: value
    }));
  };

  // =====================================================
  // SAVE SETTINGS
  // =====================================================

  const handleSave = async () => {

    try {

      const response = await fetch(

        "/api/settings",

        {

          method: "PUT",

          headers: {

            "Content-Type":
              "application/json"
          },

          body: JSON.stringify(formData)
        }
      );

      const data = await response.json();

      if (response.ok) {

        alert(
          "Settings updated successfully"
        );

      } else {

        alert(
          data.error ||
          "Failed to update settings"
        );
      }

    } catch (err) {

      console.error(err);

      alert("Server error");
    }
  };

  // =====================================================
  // UI
  // =====================================================

  return (

    <div className="space-y-6 max-w-3xl">

      {/* HEADER */}

      <motion.div

        initial={{ opacity: 0 }}

        animate={{ opacity: 1 }}
      >

        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">

          <SettingsIcon className="w-5 h-5 text-primary" />

          Configuration

        </h2>

        <p className="text-sm text-muted-foreground mt-0.5">

          Temperature thresholds and polling configuration

        </p>

      </motion.div>

      {/* SETTINGS PANEL */}

      <div className="glass-panel rounded-xl p-6 space-y-6">

        {/* POLLING */}

        <div className="space-y-2">

          <Label>

            Polling Interval (seconds)

          </Label>

          <Input

            type="number"

            value={formData.polling_interval}

            onChange={(e) =>

              handleChange(

                "polling_interval",

                e.target.value
              )
            }
          />

        </div>

        {/* TEMPERATURE */}

        <div className="space-y-4">

          <div className="flex items-center gap-2">

            <Thermometer className="w-4 h-4 text-red-400" />

            <h3 className="text-sm font-semibold text-white">

              Temperature Thresholds

            </h3>

          </div>

          {/* WARNING */}

          <div className="space-y-2">

            <Label>

              Warning Threshold (°C)

            </Label>

            <Input

              type="number"

              value={
                formData.temp_warning_threshold
              }

              onChange={(e) =>

                handleChange(

                  "temp_warning_threshold",

                  e.target.value
                )
              }
            />

          </div>

          {/* CRITICAL */}

          <div className="space-y-2">

            <Label>

              Critical Threshold (°C)

            </Label>

            <Input

              type="number"

              value={
                formData.temp_critical_threshold
              }

              onChange={(e) =>

                handleChange(

                  "temp_critical_threshold",

                  e.target.value
                )
              }
            />

          </div>

        </div>

        {/* SAVE BUTTON */}

        <Button onClick={handleSave}>

          <Save className="w-4 h-4 mr-2" />

          Save Settings

        </Button>

      </div>

      {/* SWITCH FLEET MANAGEMENT PANEL */}

      <div className="glass-panel rounded-xl p-6 space-y-6 mt-6">

        <div className="flex items-center gap-2">

          <Network className="w-4 h-4 text-cyan-400" />

          <h3 className="text-sm font-semibold text-white">

            Switch Fleet Management

          </h3>

        </div>

        <div className="space-y-2">

          <Label>

            Switch IP Address

          </Label>

          <Input

            type="text"

            placeholder="e.g. 192.168.10.212"

            value={ipInput}

            onChange={(e) => setIpInput(e.target.value)}

            disabled={actionLoading}

          />

          <p className="text-[11px] text-muted-foreground mt-1">

            Add a new switch IP to start polling its health stats, or remove a switch to delete all associated metrics.

          </p>

        </div>

        <div className="flex gap-3">

          <Button 

            onClick={handleAddSwitch} 

            disabled={actionLoading}

            className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border border-cyan-500/30"

          >

            <Plus className="w-4 h-4 mr-2" />

            Add Switch

          </Button>

          <Button 

            onClick={handleRemoveSwitch} 

            disabled={actionLoading}

            variant="destructive"

          >

            <Trash className="w-4 h-4 mr-2" />

            Remove Switch

          </Button>

        </div>

      </div>

    </div>
  );
}