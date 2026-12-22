import BikeImage from "./BikeImage.jsx";

export default function Pic({ bike }) {
  return bike.img
    ? <img className="photo" src={bike.img} alt={bike.name} loading="lazy" />
    : <BikeImage color={bike.color} type={bike.type} />;
}
