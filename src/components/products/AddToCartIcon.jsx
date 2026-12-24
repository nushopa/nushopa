import { BsFillBasketFill } from "react-icons/bs";
import { IoClose } from "react-icons/io5";

const AddToCartIcon = ({
  isSelected = false,
  isLoading = false,
  disabled = false,
  onClick,
  className = "",
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={isSelected ? "Remove from cart" : "Add to cart"}
      className={[
        "flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 ease-in-out",
        "shadow-sm",
        isSelected
          ? "border-mainGreen bg-mainGreen"
          : "border-gray-200 bg-white hover:border-mainGreen/50",
        !disabled && "hover:scale-105 active:scale-95",
        disabled && "cursor-not-allowed opacity-40",
        isLoading && "animate-pulse",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {isSelected ? (
        <IoClose className="h-[18px] w-[18px] text-white transition-colors duration-200" />
      ) : (
        <BsFillBasketFill className="h-[18px] w-[18px] text-mainGreen transition-colors duration-200" />
      )}
    </button>
  );
};

export default AddToCartIcon;
