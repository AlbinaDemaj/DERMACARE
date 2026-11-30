// Opens the bag drawer from anywhere without threading a context through pages.
export const openBag = () => window.dispatchEvent(new Event("dermacare:bag"));
