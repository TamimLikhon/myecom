import MenuItem from "@/components/MenuItem";
import {
  MdCategory,
  MdLocalOffer,
  MdStore,
  MdSubdirectoryArrowRight,
} from "react-icons/md";
import Link from "next/link";

export default function AdminSidePanel() {
  return (
    <div className="grid grid-rows-2 sm:grid-rows-2 lg:grid-rows-4 gap-4">
      <Link href={"/admin-controls/categories"} className="focus:outline-none">
        <MenuItem Icon={MdCategory} Title={"Categories"} />
      </Link>
      <Link
        href={"/admin-controls/subcategories"}
        className="focus:outline-none"
      >
        <MenuItem Icon={MdSubdirectoryArrowRight} Title={"Subcategories"} />
      </Link>
      <Link href={"/admin-controls/inventory"} className="focus:outline-none">
        <MenuItem Icon={MdStore} Title={"Inventory"} />
      </Link>
      <Link href={"/admin-controls/offers"} className="focus:outline-none">
        <MenuItem Icon={MdLocalOffer} Title={"Offers"} />
      </Link>
    </div>
  );
}
