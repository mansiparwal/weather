import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchWeather } from "./weatherSlice";
import type { RootState, AppDispatch } from "./store";

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const { current, forecast, loading, error } = useSelector((state: RootState) => state.weather);

  const [address, setAddress] = useState("");

  const handleFetch = () => {
    if (address.trim() !== "") {
      dispatch(fetchWeather(address.trim()));
    }
  };

  return (
    <div className="min-h-screen bg-blue-50 p-6 flex flex-col items-center">
      <h1 className="text-3xl font-bold mb-4">Weather App</h1>
      <div className="flex mb-4">
        <input
          className="border p-2 rounded-l"
          type="text"
          placeholder="Enter address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
        <button className="bg-blue-500 text-white p-2 rounded-r" onClick={handleFetch}>
          Fetch
        </button>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-500">{error}</p>}

      {current && (
        <div className="bg-white p-4 rounded shadow mb-4 w-80">
          <h2 className="text-xl font-semibold">Current Weather</h2>
          <p>Temp: {current.temp} °C</p>
          <p>Min: {current.temp_min} °C</p>
          <p>Max: {current.temp_max} °C</p>
        </div>
      )}

      {forecast.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-3xl">
          {forecast.map((item, index) => (
            <div key={index} className="bg-white p-4 rounded shadow">
              <p className="font-semibold">{item.dt_txt}</p>
              <p>Temp: {item.temp} °C</p>
              <p>Min: {item.temp_min} °C</p>
              <p>Max: {item.temp_max} °C</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
