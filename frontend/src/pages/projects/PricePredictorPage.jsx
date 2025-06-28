import React, { useState } from "react";
import {
  ThemeProvider,
  Card,
  CardHeader,
  CardBody,
  Typography,
  Button,
  Input,
  Select,
  Option,
  Checkbox,
  Collapse,
  Spinner,
} from "@material-tailwind/react";
import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/24/outline";
import "@fontsource/inter";

// ————————————————————————————————————————————————————————————
// Mock data – in production fetch these from your API
// ————————————————————————————————————————————————————————————
const BRANDS = ["Audi", "BMW", "Mercedes", "Volkswagen", "Škoda", "Toyota"];
const MODELS = {
  Audi: ["A3", "A4", "Q5"],
  BMW: ["1 Series", "3 Series", "X5"],
  Mercedes: ["A-Class", "C-Class", "GLC"],
  Volkswagen: ["Golf", "Passat", "Tiguan"],
  Škoda: ["Fabia", "Octavia", "Superb"],
  Toyota: ["Corolla", "Yaris", "RAV4"]
};
const YEARS = Array.from({ length: 25 }, (_, i) => `${2025 - i}`);
const FUEL_TYPES = ["Petrol", "Diesel", "Hybrid", "Electric", "LPG"];
const BODY_TYPES = ["Hatchback", "Sedan", "SUV", "Wagon", "Coupe", "Convertible"];
const TRANSMISSIONS = ["Manual", "Automatic", "CVT", "Dual-clutch"];
const COLORS = ["Black", "White", "Silver", "Red", "Blue", "Grey"];
const EMISSION_CLASSES = ["Euro 6", "Euro 5", "Euro 4"];
const DRIVE_TYPES = ["FWD", "RWD", "AWD/4x4"];

export function PricePredictorPage() {
  // — form state
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [mileage, setMileage] = useState("");
  const [fuelType, setFuelType] = useState("");
  const [bodyType, setBodyType] = useState("");
  const [transmission, setTransmission] = useState("");
  const [color, setColor] = useState("");
  const [seats, setSeats] = useState("");
  const [doors, setDoors] = useState("");
  const [emissionClass, setEmissionClass] = useState("");
  const [ac, setAc] = useState(false);
  const [engineSize, setEngineSize] = useState("");
  const [driveType, setDriveType] = useState("");
  const [powerHp, setPowerHp] = useState("");

  // — UI state
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  // helper: model options depend on brand
  const renderModelOptions = () =>
    brand
      ? MODELS[brand].map((m) => (
          <Option key={m} value={m}>
            {m}
          </Option>
        ))
      : [];

  // reset form + results
  const reset = () => {
    setBrand("");
    setModel("");
    setYear("");
    setMileage("");
    setFuelType("");
    setBodyType("");
    setTransmission("");
    setColor("");
    setSeats("");
    setDoors("");
    setEmissionClass("");
    setEngineSize("");
    setDriveType("");
    setPowerHp("");
    setAc(false);
    setResult(null);
  };

  // simulate an API call
  const handlePredict = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    setResult({
      price: 18250,
      deviation: 640,
      imageUrl:
        "https://gcdn.polovniautomobili.com/user-images/thumbs/2685/26850387/0d044b41b98b-1920x1080.jpg",
      url: "https://www.polovniautomobili.com/auto-oglasi/26850387",
      suggestions: [
        {
          brand: "Volkswagen",
          model: "Golf 7",
          price: 17400,
          img:
            "https://gcdn.polovniautomobili.com/user-images/thumbs/2666/26660232/cde8aa282745-800x600.jpg",
          url: "https://www.polovniautomobili.com/auto-oglasi/26660232"
        },
        {
          brand: "Škoda",
          model: "Octavia",
          price: 16500,
          img:
            "https://gcdn.polovniautomobili.com/user-images/thumbs/2645/26458781/c7e7cfb48c09-800x600.jpg",
          url: "https://www.polovniautomobili.com/auto-oglasi/26458781"
        },
        {
          brand: "Toyota",
          model: "Corolla",
          price: 18900,
          img:
            "https://gcdn.polovniautomobili.com/user-images/thumbs/2656/26566755/d9beca5da4de-800x600.jpg",
          url: "https://www.polovniautomobili.com/auto-oglasi/26566755"
        }
      ]
    });
    setLoading(false);
  };

  // shared props & classes
  const sharedProps = { color: "teal", size: "lg", variant: "outlined" };
  const buttonClass =
    "shadow-xl shadow-teal-500/20 hover:shadow-teal-500/40 hover:scale-105 transition-transform";
  const accent = "#F4A261";

  return (
    <ThemeProvider>
      <div className="font-inter bg-[#F7FAFC] min-h-screen px-6 py-12">
        <div className="mx-auto max-w-7xl">
          <Card className="rounded-3xl bg-white/10 backdrop-blur-lg border border-white/20 shadow-2xl overflow-hidden">
            {/* — Header */}
            <CardHeader
              floated={false}
              shadow={false}
              className="bg-gradient-to-r from-[#005F73] to-[#0A9396] py-12 text-center"
            >
              <Typography
                variant="h2"
                className="text-[2.5rem] font-semibold text-white tracking-tight"
              >
                🚗 AI-Powered Car Valuator
              </Typography>
              <Typography className="mt-2 text-lg text-white/80 leading-relaxed">
                Fill in the basics (or open advanced) — we crunch live listings to predict the price.
              </Typography>
              {/* linear progress */}
              {loading && <div className="mt-6 h-1 bg-gradient-to-r from-[#005F73] to-[#0A9396] animate-pulse" />}
            </CardHeader>

            {/* — Body */}
            <CardBody className="space-y-10 p-8">
              {/* Primary Fields */}
              <div className="grid gap-6 lg:grid-cols-3">
                <Select label="Brand *" {...sharedProps} value={brand} onChange={(v) => { setBrand(v); setModel(""); }}>
                  {BRANDS.map((b) => (
                    <Option key={b} value={b}>
                      {b}
                    </Option>
                  ))}
                </Select>
                <Select label="Model *" {...sharedProps} value={model} onChange={setModel} disabled={!brand}>
                  {renderModelOptions()}
                </Select>
                <Select label="Year *" {...sharedProps} value={year} onChange={setYear}>
                  {YEARS.map((y) => (
                    <Option key={y} value={y}>
                      {y}
                    </Option>
                  ))}
                </Select>
                <Input
                  label="Mileage (km) *"
                  type="number"
                  min={0}
                  {...sharedProps}
                  value={mileage}
                  onChange={(e) => setMileage(e.target.value)}
                />
                <Select label="Fuel *" {...sharedProps} value={fuelType} onChange={setFuelType}>
                  {FUEL_TYPES.map((f) => (
                    <Option key={f} value={f}>
                      {f}
                    </Option>
                  ))}
                </Select>
                <Select label="Transmission *" {...sharedProps} value={transmission} onChange={setTransmission}>
                  {TRANSMISSIONS.map((t) => (
                    <Option key={t} value={t}>
                      {t}
                    </Option>
                  ))}
                </Select>
                <Select label="Body Type *" {...sharedProps} value={bodyType} onChange={setBodyType}>
                  {BODY_TYPES.map((b) => (
                    <Option key={b} value={b}>
                      {b}
                    </Option>
                  ))}
                </Select>
              </div>

              {/* Advanced Toggle */}
              <div className="text-center">
                <Button
                  variant="outlined"
                  color="teal"
                  size="lg"
                  className="mx-auto flex items-center gap-2 rounded-full border-2"
                  onClick={() => setShowAdvanced((o) => !o)}
                >
                  {showAdvanced ? <ChevronUpIcon className="h-5 w-5" /> : <ChevronDownIcon className="h-5 w-5" />}
                  {showAdvanced ? "Hide Advanced" : "Show Advanced"}
                </Button>
              </div>

              {/* Advanced Fields */}
              <Collapse open={showAdvanced} className="grid gap-6 lg:grid-cols-3">
                <Select label="Color" {...sharedProps} value={color} onChange={setColor}>
                  {COLORS.map((c) => (
                    <Option key={c} value={c}>{c}</Option>
                  ))}
                </Select>
                <Input
                  label="Seats"
                  type="number"
                  min={1}
                  max={9}
                  {...sharedProps}
                  value={seats}
                  onChange={(e) => setSeats(e.target.value)}
                />
                <Input
                  label="Doors"
                  type="number"
                  min={2}
                  max={5}
                  {...sharedProps}
                  value={doors}
                  onChange={(e) => setDoors(e.target.value)}
                />
                <Select label="Emission Class" {...sharedProps} value={emissionClass} onChange={setEmissionClass}>
                  {EMISSION_CLASSES.map((ec) => (
                    <Option key={ec} value={ec}>{ec}</Option>
                  ))}
                </Select>
                <Select label="Drive Type" {...sharedProps} value={driveType} onChange={setDriveType}>
                  {DRIVE_TYPES.map((d) => (
                    <Option key={d} value={d}>{d}</Option>
                  ))}
                </Select>
                <Input
                  label="Engine Size (cc)"
                  type="number"
                  min={500}
                  max={8000}
                  {...sharedProps}
                  value={engineSize}
                  onChange={(e) => setEngineSize(e.target.value)}
                />
                <Input
                  label="Power (HP)"
                  type="number"
                  min={20}
                  max={2000}
                  {...sharedProps}
                  value={powerHp}
                  onChange={(e) => setPowerHp(e.target.value)}
                />
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="ac"
                    ripple={false}
                    color="teal"
                    checked={ac}
                    onChange={(e) => setAc(e.target.checked)}
                  />
                  <label htmlFor="ac" className="select-none text-sm">A/C equipped</label>
                </div>
              </Collapse>

              {/* Actions */}
              <div className="flex flex-col items-center gap-4 lg:flex-row lg:justify-center">
                <Button
                  color="teal"
                  size="lg"
                  disabled={loading}
                  onClick={handlePredict}
                  className={`rounded-full px-10 py-3 font-medium ${buttonClass}`}
                >
                  {loading ? <Spinner color="white" className="h-5 w-5" /> : "Predict Price"}
                </Button>
                <Button
                  color="teal"
                  size="lg"
                  variant="outlined"
                  disabled={loading}
                  onClick={reset}
                  className={`rounded-full px-10 py-3 font-medium border-2 border-teal-500 hover:bg-[${accent}]/10 transition`} 
                >
                  Reset
                </Button>
              </div>

              {/* — Result */}
              {result && (
                <div className="space-y-16 pt-12">
                  {/* Main match */}
                  <Card className="flex flex-col md:flex-row overflow-hidden rounded-3xl bg-white/70 backdrop-blur-lg border border-white/30 shadow-lg transition-shadow duration-300">
                    <div className="relative md:w-1/2 h-64 md:h-auto">
                      <img
                        src={result.imageUrl}
                        alt="Best match"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/40 to-transparent">
                        <Typography
                          variant="h4"
                          className="text-white font-semibold text-[1.75rem] leading-snug"
                        >
                          €{result.price.toLocaleString()}
                          <span className="text-sm font-light tracking-wider"> ±{result.deviation}€</span>
                        </Typography>
                      </div>
                    </div>
                    <div className="flex flex-col justify-center items-center p-8 md:w-1/2 bg-[#EEEDF3]">
                      <Typography
                        variant="h5"
                        className="text-[#005F73] font-medium text-[1.75rem] mb-6"
                      >
                        Closest live match for your configuration
                      </Typography>
                      <Button
                        size="lg"
                        style={{ backgroundColor: accent }}
                        className="text-white rounded-full px-12 py-3 hover:bg-[#FFB557] transition-shadow shadow-md"
                        onClick={() => window.open(result.url, "_blank")}
                      >
                        View Listing
                      </Button>
                    </div>
                  </Card>

                  {/* Similar offers */}
                  <div>
                    <Typography
                      variant="h5"
                      className="text-center text-[#005F73] font-medium text-[1.75rem] mb-8"
                    >
                      Similar offers
                    </Typography>
                    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                      {result.suggestions.map((sug) => (
                        <Card
                          key={sug.url}
                          onClick={() => window.open(sug.url, "_blank")}
                          className="group cursor-pointer overflow-hidden rounded-2xl bg-white border border-[#CBD5E1] shadow-sm hover:shadow-lg transition-shadow duration-300"
                        >
                          <div className="overflow-hidden">
                            <img
                              src={sug.img}
                              alt={`${sug.brand} ${sug.model}`}
                              loading="lazy"
                              className="w-full h-44 object-cover transition-transform duration-500 group-hover:scale-110"
                            />
                          </div>
                          <CardBody className="p-5">
                            <Typography variant="h6" className="text-[#005F73] font-medium">
                              {sug.brand} {sug.model}
                            </Typography>
                            <Typography className="mt-1 text-gray-600">
                              from €{sug.price.toLocaleString()}
                            </Typography>
                          </CardBody>
                        </Card>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </ThemeProvider>
  );
}

export default PricePredictorPage;
