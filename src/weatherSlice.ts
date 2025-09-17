import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import type { RootState } from "./store";

const API_KEY = "074ac0e658f30430640f4b5a567c01b2";

interface WeatherInfo {
  temp: number;
  temp_min: number;
  temp_max: number;
}

interface ForecastInfo {
  dt_txt: string;
  temp: number;
  temp_min: number;
  temp_max: number;
}

interface CachedData {
  current: WeatherInfo;
  forecast: ForecastInfo[];
}

interface WeatherState {
  cache: Record<string, CachedData>;
  current: WeatherInfo | null;
  forecast: ForecastInfo[];
  loading: boolean;
  error: string | null;
}

const initialState: WeatherState = {
  cache: {},
  current: null,
  forecast: [],
  loading: false,
  error: null,
};

// Async thunk to fetch weather data
export const fetchWeather = createAsyncThunk<
  { address: string; current: WeatherInfo; forecast: ForecastInfo[] },
  string,
  { state: RootState }
>("weather/fetchWeather", async (address, { getState }) => {
  const { cache } = getState().weather;

  if (cache[address]) {
    return {
      address,
      current: cache[address].current,
      forecast: cache[address].forecast,
    };
  }

  const response = await axios.get(
    `https://api.openweathermap.org/data/2.5/forecast?q=${address}&units=metric&appid=${API_KEY}`
  );

  const data = response.data;

  const current: WeatherInfo = {
    temp: data.list[0].main.temp,
    temp_min: data.list[0].main.temp_min,
    temp_max: data.list[0].main.temp_max,
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const forecast: ForecastInfo[] = data.list.slice(1, 6).map((item: any) => ({
    dt_txt: item.dt_txt,
    temp: item.main.temp,
    temp_min: item.main.temp_min,
    temp_max: item.main.temp_max,
  }));

  return { address, current, forecast };
});

const weatherSlice = createSlice({
  name: "weather",
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchWeather.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWeather.fulfilled, (state, action: PayloadAction<{ address: string; current: WeatherInfo; forecast: ForecastInfo[] }>) => {
        const { address, current, forecast } = action.payload;
        state.loading = false;
        state.current = current;
        state.forecast = forecast;
        state.cache[address] = { current, forecast };
      })
      .addCase(fetchWeather.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed to fetch data";
      });
  },
});

export default weatherSlice.reducer;
