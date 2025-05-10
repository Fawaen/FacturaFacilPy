"use client"

import type React from "react"
import { useState } from "react"

interface TooltipProps {
  children: React.ReactNode
  content: string
  position?: "top" | "bottom" | "left" | "right"
}

const Tooltip: React.FC<TooltipProps> = ({ children, content, position = "top" }) => {
  const [isVisible, setIsVisible] = useState(false)

  const positionClasses = {
    top: "bottom-full left-1/2 transform -translate-x-1/2 mb-1",
    bottom: "top-full left-1/2 transform -translate-x-1/2 mt-1",
    left: "right-full top-1/2 transform -translate-y-1/2 mr-1",
    right: "left-full top-1/2 transform -translate-y-1/2 ml-1",
  }

  return (
    <div className="relative inline-block">
      <div onMouseEnter={() => setIsVisible(true)} onMouseLeave={() => setIsVisible(false)}>
        {children}
      </div>
      {isVisible && (
        <div
          className={`absolute z-10 p-2 text-xs text-white bg-gray-900 rounded-md shadow-lg ${positionClasses[position]}`}
        >
          {content}
          <div
            className={`absolute w-2 h-2 bg-gray-900 transform rotate-45 ${
              position === "top"
                ? "top-full -mt-1 left-1/2 -translate-x-1/2"
                : position === "bottom"
                  ? "bottom-full -mb-1 left-1/2 -translate-x-1/2"
                  : position === "left"
                    ? "left-full -ml-1 top-1/2 -translate-y-1/2"
                    : "right-full -mr-1 top-1/2 -translate-y-1/2"
            }`}
          />
        </div>
      )}
    </div>
  )
}

export default Tooltip
