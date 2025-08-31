"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Mic, MicOff, Send } from "lucide-react";
import { useDevices } from "../context/device-context"; // Import the context

export default function VoiceAssistant() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const recognitionRef = useRef(null);
  const timeoutRef = useRef(null);

  // Get the refreshDevices function from context with error handling
  const deviceContext = useDevices();
  const refreshDevices =
    deviceContext?.refreshDevices ||
    (() => {
      console.warn("refreshDevices function not available");
    });

  // Cleanup function
  const cleanup = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.error("Error stopping recognition:", error);
      }
      recognitionRef.current = null;
    }

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    setIsListening(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  const startListening = useCallback(() => {
    // Check for speech recognition support
    if (
      !("webkitSpeechRecognition" in window) &&
      !("SpeechRecognition" in window)
    ) {
      setTranscript("Speech recognition not supported in this browser");
      return;
    }

    try {
      cleanup(); // Clean up any existing recognition

      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();

      recognitionRef.current.lang = "en-US";
      recognitionRef.current.interimResults = true;
      recognitionRef.current.continuous = true;
      recognitionRef.current.maxAlternatives = 3;

      recognitionRef.current.onstart = () => {
        setIsListening(true);
        setTranscript("");

        // Auto-stop after 10 seconds to prevent indefinite listening
        timeoutRef.current = setTimeout(() => {
          stopListening();
        }, 10000);
      };

      recognitionRef.current.onresult = (event) => {
        try {
          let finalTranscript = "";
          let interimTranscript = "";

          for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i] && event.results[i][0]) {
              const transcriptPart = event.results[i][0].transcript;
              if (event.results[i].isFinal) {
                finalTranscript += transcriptPart;
              } else {
                interimTranscript += transcriptPart;
              }
            }
          }

          setTranscript(finalTranscript || interimTranscript);

          // Auto-process final commands immediately
          if (finalTranscript.trim()) {
            stopListening();
            processVoiceCommand(finalTranscript.trim());
          }
        } catch (error) {
          console.error("Error processing speech results:", error);
          setTranscript("Error processing speech");
          stopListening();
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);

        switch (event.error) {
          case "no-speech":
            setTranscript("No speech detected - try again");
            break;
          case "audio-capture":
            setTranscript("Microphone access denied");
            break;
          case "not-allowed":
            setTranscript("Microphone permission required");
            break;
          case "network":
            setTranscript("Network error - check connection");
            break;
          case "aborted":
            setTranscript("Speech recognition stopped");
            break;
          default:
            setTranscript("Voice recognition error - try again");
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
          timeoutRef.current = null;
        }
      };

      recognitionRef.current.start();
    } catch (error) {
      console.error("Error starting speech recognition:", error);
      setTranscript("Failed to start voice recognition");
      setIsListening(false);
    }
  }, [cleanup]);

  const stopListening = useCallback(() => {
    cleanup();
  }, [cleanup]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const processVoiceCommand = useCallback(
    async (voiceText) => {
      if (!voiceText || typeof voiceText !== "string") {
        setTranscript("Invalid command");
        return;
      }

      setIsProcessing(true);

      try {
        const { deviceName, roomName, action, apiDeviceName } =
          extractKeywords(voiceText);

        if (!deviceName || action === null || !apiDeviceName) {
          setTranscript(`"${voiceText}" - Command not recognized`);
          return;
        }

        // Immediate feedback without waiting for API
        let actionText;
        if (apiDeviceName === "Door") {
          actionText = action ? "OPENING" : "CLOSING";
        } else {
          actionText = action ? "TURNING ON" : "TURNING OFF";
        }

        setTranscript(
          `${actionText} ${deviceName}${roomName ? " in " + roomName : ""}...`
        );

        // API call with device refresh on success
        const result = await executeDeviceControl(
          apiDeviceName,
          action,
          roomName
        );

        if (result && result !== false) {
          const finalActionText =
            apiDeviceName === "Door"
              ? action
                ? "OPENED"
                : "CLOSED"
              : action
              ? "ON"
              : "OFF";

          // setTimeout(() => {
          setTranscript(
            `${deviceName} ${finalActionText}${
              roomName ? " in " + roomName : ""
            } - SUCCESS`
          );
          // }, 1000); // Slight delay for realism
          setTimeout(() => {
            setTranscript("");
          }, 3000); // Clear message after a few seconds

          // Refresh devices after successful API call
          try {
            await refreshDevices();
          } catch (refreshError) {
            console.error("Error refreshing devices:", refreshError);
          }
        } else {
          setTranscript(`Failed to control ${deviceName}`);
        }
      } catch (error) {
        console.error("Voice command processing error:", error);
        setTranscript(`Error: ${deviceName || "device"} command failed`);
      } finally {
        setIsProcessing(false);
      }
    },
    [refreshDevices]
  );

  const extractKeywords = useCallback((voiceText) => {
    if (!voiceText || typeof voiceText !== "string") {
      return {
        deviceName: null,
        roomName: null,
        action: null,
        apiDeviceName: null,
      };
    }

    const lowerText = voiceText.toLowerCase().trim();

    const devicePatterns = [
      {
        patterns: ["fan", "ceiling fan", "table fan", "exhaust fan"],
        apiName: "Fan",
      },
      {
        patterns: ["light", "lights", "lamp", "lighting", "led"],
        apiName: "Light",
      },
      { patterns: ["bulb"], apiName: "Bulb" },
      {
        patterns: [
          "ac",
          "air conditioner",
          "airconditioner",
          "air conditioning",
          "cooling",
          "cooler",
        ],
        apiName: "AC",
      },
      { patterns: ["tv", "television", "tele", "smart tv"], apiName: "TV" },
      { patterns: ["door", "main door", "front door"], apiName: "Door" },
      { patterns: ["window", "windows"], apiName: "Window" },
    ];

    const roomPatterns = [
      {
        patterns: ["room 1", "room1", "room one", "first room"],
        roomName: "room 1",
      },
      {
        patterns: ["bedroom", "bed room", "master bedroom", "bedroom"],
        roomName: "Bedroom",
      },
      {
        patterns: ["living room", "livingroom", "living", "hall"],
        roomName: "Living Room",
      },
    ];

    let deviceName = null;
    let apiDeviceName = null;

    // Find device
    for (const deviceGroup of devicePatterns) {
      for (const pattern of deviceGroup.patterns) {
        if (lowerText.includes(pattern)) {
          deviceName = pattern;
          apiDeviceName = deviceGroup.apiName;
          break;
        }
      }
      if (deviceName) break;
    }

    // Find room
    let roomName = null;
    for (const roomGroup of roomPatterns) {
      for (const pattern of roomGroup.patterns) {
        if (lowerText.includes(pattern)) {
          roomName = roomGroup.roomName;
          break;
        }
      }
      if (roomName) break;
    }

    // Determine action
    let action = null;
    if (apiDeviceName === "Door") {
      if (lowerText.match(/\b(open|unlock)\b/)) {
        action = 1;
      } else if (lowerText.match(/\b(close|lock|shut)\b/)) {
        action = 0;
      }
    } else {
      if (
        lowerText.match(/\b(on|turn on|switch on|start|open|activate|enable)\b/)
      ) {
        action = 1;
      } else if (
        lowerText.match(
          /\b(off|turn off|switch off|stop|close|deactivate|disable)\b/
        )
      ) {
        action = 0;
      }
    }

    return { deviceName, roomName, action, apiDeviceName };
  }, []);

  const executeDeviceControl = useCallback(
    async (apiDeviceName, state, roomName = null) => {
      if (!apiDeviceName || state === null || state === undefined) {
        throw new Error("Invalid device control parameters");
      }

      let url, token;

      // Determine URL and token based on room
      if (
        roomName === "room 1" ||
        roomName === "room1" ||
        roomName == "Bedroom"
      ) {
        url = "http://10.74.221.252:8888/Room1_apptoogle";
        token = "W67hxfsn8BPTGbO5yzA9VgNFXmk1it*v";
      } else {
        url = "http://10.74.221.252:8888/apptoogle";
        token = "5G%6wtJuohaDKnOHbQzVTl*IA3ixgN8@";
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout

      try {
        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            Appliance_name: apiDeviceName,
            state: state,
          }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();
        return result;
      } catch (error) {
        clearTimeout(timeoutId);

        if (error.name === "AbortError") {
          console.error("API request timeout");
          throw new Error("Request timeout");
        } else if (error.name === "TypeError") {
          console.error("Network error:", error);
          throw new Error("Network connection failed");
        } else {
          console.error("API error:", error);
          throw error;
        }
      }
    },
    []
  );

  const handleManualSubmit = useCallback(() => {
    if (transcript.trim() && !isProcessing) {
      processVoiceCommand(transcript.trim());
    }
  }, [transcript, isProcessing, processVoiceCommand]);

  const handleKeyPress = useCallback(
    (e) => {
      if (e.key === "Enter" && !isProcessing) {
        handleManualSubmit();
      }
    },
    [handleManualSubmit, isProcessing]
  );

  return (
    <div className="w-full max-w-4xl p-3 mx-auto border shadow-lg bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 border-cyan-500/20 shadow-cyan-500/10 rounded-xl backdrop-blur-sm">
      <div className="flex items-center space-x-3">
        {/* Voice Control Button */}
        <button
          onClick={toggleListening}
          disabled={isProcessing}
          className={`
            relative flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 border-2 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed
            ${
              isListening
                ? "bg-red-500/20 border-red-400/50 text-red-300 shadow-lg shadow-red-400/30"
                : "bg-cyan-500/10 border-cyan-400/50 text-cyan-300 hover:bg-cyan-400/20 hover:shadow-lg hover:shadow-cyan-400/30"
            }
          `}
          aria-label={isListening ? "Stop listening" : "Start listening"}
        >
          {isListening ? (
            <>
              <Mic className="w-4 h-4" />
              <div className="absolute inset-0 border-2 rounded-full border-red-400/30 animate-ping"></div>
            </>
          ) : (
            <MicOff className="w-4 h-4" />
          )}
        </button>

        {/* Text Input */}
        <input
          type="text"
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={isListening || isProcessing}
          placeholder={
            isProcessing
              ? "Processing command..."
              : isListening
              ? "Listening... speak your command"
              : "Click mic to speak or type command here"
          }
          className="flex-1 h-10 px-4 py-2 text-sm text-gray-200 placeholder-gray-500 transition-all duration-200 border rounded-lg bg-gray-800/60 border-gray-600/50 focus:outline-none focus:border-cyan-400/50 focus:bg-gray-800/80 disabled:opacity-50 disabled:cursor-not-allowed"
          maxLength={200}
        />

        {/* Process Button */}
        {transcript.trim() && !isListening && (
          <button
            onClick={handleManualSubmit}
            disabled={isProcessing}
            className="flex items-center justify-center flex-shrink-0 w-10 h-10 transition-all duration-200 border rounded-lg bg-gradient-to-r from-cyan-600/20 to-blue-600/20 border-cyan-400/50 text-cyan-200 hover:from-cyan-500/30 hover:to-blue-500/30 hover:shadow-lg hover:shadow-cyan-400/20 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Process command"
          >
            {isProcessing ? (
              <div className="w-4 h-4 border-2 border-cyan-400 rounded-full border-t-transparent animate-spin"></div>
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Status indicator */}
      {isProcessing && (
        <div className="mt-2 text-xs text-cyan-400 animate-pulse">
          Processing command...
        </div>
      )}
    </div>
  );
}
