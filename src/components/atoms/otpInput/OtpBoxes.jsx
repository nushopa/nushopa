import { useEffect, useRef } from "react";

const OTP_LENGTH = 6;

const OtpBoxes = ({
  value = "",
  onChange,
  hasError = false,
  disabled = false,
}) => {
  const inputRefs = useRef([]);
  const digits = Array.from({ length: OTP_LENGTH }, (_, i) => value[i] ?? "");

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const focusBox = (index) => {
    inputRefs.current[Math.max(0, Math.min(OTP_LENGTH - 1, index))]?.focus();
  };

  const update = (next) => {
    onChange?.(next.join("").slice(0, OTP_LENGTH));
  };

  const handleChange = (index, event) => {
    const raw = event.target.value.replace(/\D/g, "");
    const next = [...digits];

    if (!raw) {
      next[index] = "";
      update(next);
      return;
    }

    const chars = raw.slice(0, OTP_LENGTH - index).split("");
    chars.forEach((ch, offset) => {
      next[index + offset] = ch;
    });
    update(next);
    focusBox(index + chars.length);
  };

  const handleKeyDown = (index, event) => {
    if (event.key === "Backspace") {
      if (digits[index]) {
        const next = [...digits];
        next[index] = "";
        update(next);
      } else {
        focusBox(index - 1);
      }
    } else if (event.key === "ArrowLeft") {
      focusBox(index - 1);
    } else if (event.key === "ArrowRight") {
      focusBox(index + 1);
    }
  };

  const handlePaste = (index, event) => {
    const pasted = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH - index);
    if (!pasted) return;
    event.preventDefault();
    const next = [...digits];
    pasted.split("").forEach((ch, offset) => {
      next[index + offset] = ch;
    });
    update(next);
    focusBox(index + pasted.length);
  };

  return (
    <div
      className="mx-auto grid w-full max-w-[320px] grid-cols-6 gap-2 sm:gap-3"
      role="group"
      aria-label="Verification code"
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={1}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(index, e)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={(e) => handlePaste(index, e)}
          onFocus={(e) => e.target.select()}
          aria-label={`Verification code digit ${index + 1}`}
          className={[
            "h-12 w-full rounded-lg border text-center text-xl font-semibold text-gray-900 outline-none transition-all sm:h-14",
            disabled ? "cursor-not-allowed bg-gray-100 text-gray-500" : "bg-white",
            hasError
              ? "border-red-500 bg-red-50 focus:border-red-500 focus:ring-2 focus:ring-red-200"
              : digit
                ? "border-mainGreen bg-green-50 focus:border-mainGreen focus:ring-2 focus:ring-green-200"
                : "border-gray-300 focus:border-mainGreen focus:ring-2 focus:ring-green-200",
          ].join(" ")}
        />
      ))}
    </div>
  );
};

export default OtpBoxes;
