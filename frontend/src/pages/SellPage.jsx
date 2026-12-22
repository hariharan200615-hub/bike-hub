import { useDispatch, useSelector } from "react-redux";
import SellForm from "../components/SellForm.jsx";
import MyListings from "../components/MyListings.jsx";
import { addBike, removeBike, selectMyBikes } from "../store/bikesSlice.js";
import { setPage } from "../store/uiSlice.js";

export default function SellPage() {
  const dispatch = useDispatch();
  const mine = useSelector(selectMyBikes);
  const onAdd = async (b) => {
    const r = await dispatch(addBike(b));
    if (addBike.rejected.match(r)) return alert(r.payload);
    dispatch(setPage("buy"));
  };
  const onRemove = async (id) => {
    const r = await dispatch(removeBike(id));
    if (removeBike.rejected.match(r)) alert(r.payload);
  };
  return (
    <>
      <SellForm onAdd={onAdd} />
      {mine.length > 0 && <MyListings items={mine} onRemove={onRemove} />}
    </>
  );
}
