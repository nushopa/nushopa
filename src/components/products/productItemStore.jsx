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
import ProductPrice from "./ProductPrice";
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
    <Card className="mx-auto flex h-full w-full max-w-sm flex-col overflow-hidden border border-gray-100 shadow-sm transition-shadow hover:shadow-md md:mx-0 md:w-90">
      <CardHeader
        shadow={false}
        floated={false}
        className="relative m-3 h-40 cursor-pointer md:h-52"
      >
        {/* Real link covering the whole image area so Google can crawl it */}
        <Link
          to={productUrl}
          aria-label={product_name}
          className="absolute inset-0 z-0"
        />

        <div className="flex h-full w-full items-center justify-center rounded-lg bg-[#F2F2F2] p-4">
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

      <CardBody className="px-4 pb-0 pt-1">
        {/* Product name is also a real link, which gives Google anchor text */}
        <Link to={productUrl} className="block">
          <Typography
            className="truncate text-base font-medium capitalize text-mainGreen"
            title={product_name}
          >
            {product_name}
          </Typography>
        </Link>

        {(vendor_name || vendor_location) && (
          <div className="mt-1 space-y-0.5 text-xs text-gray-600">
            {vendor_name && (
              <p className="flex items-center gap-1" title={vendor_name}>
                <BuildingStorefrontIcon
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span className="truncate">{vendor_name}</span>
              </p>
            )}
            {vendor_location && (
              <p
                className="flex items-center gap-1 text-gray-500"
                title={vendor_location}
              >
                <MapPinIcon
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span className="truncate">{vendor_location}</span>
              </p>
            )}
          </div>
        )}

        {out_of_stock && (
          <Typography variant="small" className="mt-0.5 font-semibold text-red-600">
            Out of Stock
          </Typography>
        )}
        {!out_of_stock && is_disabled && (
          <Typography variant="small" className="mt-0.5 font-semibold text-amber-700">
            Currently unavailable
          </Typography>
        )}
        {!out_of_stock && !is_disabled && !cart.isOpen && (
          <Typography variant="small" className="mt-0.5 font-semibold text-red-600">
            Market closed
          </Typography>
        )}
      </CardBody>

      <CardFooter className="mt-auto px-4 pb-4 pt-2">
        <div className="flex items-end justify-between gap-3">
          <ProductPrice cart={cart} />

          {cart.showQuantityDiv && !out_of_stock && (
            <div className="flex shrink-0 items-center gap-3">
              <button
                onClick={cart.handleDecrement}
                disabled={cart.isAddingToCart}
                aria-label="Decrease quantity"
                className="flex h-8 w-8 items-center justify-center rounded-md bg-mainGreen text-white disabled:opacity-40"
              >
                -
              </button>
              <span className="min-w-[1.25rem] text-center text-lg font-medium text-neutral-600 font-workSans">
                {cart.productQuantity}
              </span>
              <button
                onClick={cart.handleIncrement}
                disabled={!cart.canOrder || cart.isAddingToCart}
                aria-label="Increase quantity"
                className="flex h-8 w-8 items-center justify-center rounded-md bg-mainGreen text-white disabled:cursor-not-allowed disabled:opacity-40"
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