import React from "react";

interface DotsLoaderProps {
  size?: "small" | "medium" | "large" | "xlarge";
  text?: string;
  className?: string;
}

export const DotsLoader: React.FC<DotsLoaderProps> = ({
  size = "medium",
  text = "Loading...",
  className = "",
}) => {
  const textSizes: Record<NonNullable<DotsLoaderProps["size"]>, string> = {
    small: "text-sm",
    medium: "text-base",
    large: "text-lg",
    xlarge: "text-xl",
  };

  return (
    <div className={`flex bg-[#00000061] z-1000 flex-col items-center justify-center ${className} w-screen h-screen absolute top-0 left-0`}>
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className="flex space-x-2">
          <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce"></div>
          <div
            className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"
            style={{ animationDelay: "0.1s" }}
          ></div>
          <div
            className="w-3 h-3 bg-blue-400 rounded-full animate-bounce"
            style={{ animationDelay: "0.2s" }}
          ></div>
        </div>
        {text && (
          <p className={`${textSizes[size]} text-blue-700 font-medium`}>{text}</p>
        )}
      </div>
    </div>
  );
};
