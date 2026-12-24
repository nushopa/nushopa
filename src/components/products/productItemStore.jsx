import { truncateString } from "../../lib/util/truncateString";
import {
  Card,
  CardHeader,
  CardBody,
  CardFooter,
  Typography,
} from "@material-tailwind/react";
import { Link } from "react-router-dom";
import ProductImage from "../atoms/productImage";
import AddToCartIcon from "./AddToCartIcon";
import ProductPrice, { ProductOptions } from "./ProductPrice";
import useProductCardCart from "../../lib/hooks/useProductCardCart";
import { BuildingStorefrontIcon, MapPinIcon } from "@heroicons/react/24/outline";

export default function ProductItemStore({
  product_price,
  price_options,
  product_image,
  product_total,
  out_of_stock,
  is_disabled,
  productNameMaxLength,
  product_name,
  vendor_name,
  vendor_location,
  _id,
  carter,
}) {
  const cart = useProductCardCart({
    _id,
    product_price,
    price_options,
    product_image,
    product_name,
    carter,
    out_of_stock,
    is_disabled,
  });

  const truncatedProductName = truncateString(
    product_name,
    productNameMaxLength,
  );

  const productUrl = `/product/${_id}`;

  return (
    <Card
      className={`relative mx-auto flex w-full max-w-sm flex-col border border-gray-100 shadow-sm transition-shadow hover:shadow-md md:mx-0 md:w-90 ${
        cart.optionsOpen ? "z-30" : "z-0"
      }`}
    >
      <CardHeader
        shadow={false}
        floated={false}
        className="relative m-3 mb-0 h-40 cursor-pointer md:h-52"
      >
        {/* Real link covering the whole image area so Google can crawl it */}
        <Link
          to={productUrl}
          aria-label={product_name}
          className="absolute inset-0 z-0"
        />

        <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-xl bg-[#F4F6F4] p-4">
          <ProductImage
            product_image={product_image}
            truncatedProductName={truncatedProductName}
          />

          <div
            className="absolute right-2 top-2 z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <AddToCartIcon
              isSelected={cart.showQuantityDiv}
              isLoading={cart.isAddingToCart}
              disabled={
                out_of_stock ||
                product_total <= 0 ||
                (!cart.showQuantityDiv && !cart.canOrder)
              }
              onClick={() =>
                cart.showQuantityDiv ? cart.handleRemove() : cart.handleAdd()
              }
            />
          </div>
        </div>
      </CardHeader>

      <CardBody className="px-4 pb-0 pt-3">
        {/* Product name is also a real link, which gives Google anchor text */}
        <Link to={productUrl} className="block">
          <Typography
            className="line-clamp-2 text-[15px] font-semibold capitalize leading-5 text-mainGreen"
            title={product_name}
          >
            {product_name}
          </Typography>
        </Link>

        {(vendor_name || vendor_location) && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] leading-4">
            {vendor_name && (
              <span
                className="inline-flex min-w-0 max-w-full items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 font-medium text-green-800"
                title={vendor_name}
              >
                <BuildingStorefrontIcon
                  className="h-3 w-3 shrink-0"
                  aria-hidden="true"
                />
                <span className="truncate">{vendor_name}</span>
              </span>
            )}
            {vendor_location && (
              <span
                className="inline-flex min-w-0 max-w-full items-center gap-1 text-gray-500"
                title={vendor_location}
              >
                <MapPinIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{vendor_location}</span>
              </span>
            )}
          </div>
        )}

        {(out_of_stock || is_disabled || !cart.isOpen) && (
          <div className="mt-2">
            {out_of_stock && (
              <Typography variant="small" className="font-semibold text-red-600">
                Out of Stock
              </Typography>
            )}
            {!out_of_stock && is_disabled && (
              <Typography variant="small" className="font-semibold text-amber-700">
                Currently unavailable
              </Typography>
            )}
            {!out_of_stock && !is_disabled && !cart.isOpen && (
              <Typography variant="small" className="font-semibold text-red-600">
                Market closed
              </Typography>
            )}
          </div>
        )}

        {cart.options.length > 0 && (
          <div className="mt-3">
            <ProductOptions cart={cart} />
          </div>
        )}
      </CardBody>

      <CardFooter className="px-4 pb-4 pt-3">
        <div className="flex items-end justify-between gap-3">
          <ProductPrice cart={cart} />

          {cart.showQuantityDiv && !out_of_stock && (
            <div className="flex shrink-0 items-center gap-1 rounded-full border border-gray-200 bg-gray-50 p-1">
              <button
                onClick={cart.handleDecrement}
                disabled={cart.isAddingToCart}
                aria-label="Decrease quantity"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-200 bg-white text-sm font-semibold text-mainGreen transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                -
              </button>
              <span className="min-w-[1.5rem] text-center text-sm font-semibold tabular-nums text-gray-700">
                {cart.productQuantity}
              </span>
              <button
                onClick={cart.handleIncrement}
                disabled={!cart.canOrder || cart.isAddingToCart}
                aria-label="Increase quantity"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-mainGreen text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                +
              </button>
            </div>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
