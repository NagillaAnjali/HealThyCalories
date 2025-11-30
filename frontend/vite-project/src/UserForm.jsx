import React, { useState } from "react";

export default function UserForm() {
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    sex: "female",
    height_cm: "",
    weight_kg: "",
    diet_type: "",
    goal: "",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("http://127.0.0.1:8000/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          age: Number(formData.age),
          height_cm: Number(formData.height_cm),
          weight_kg: Number(formData.weight_kg),
        }),
      });

      if (!response.ok) {
        throw new Error("API error");
      }

      const data = await response.json();
      setResult(data.message);
    } catch (err) {
      setError("Failed to submit data.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto p-4">
      <h2 className="text-2xl font-bold mb-4">Enter Your Details</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="name"
          placeholder="Name"
          value={formData.name}
          onChange={handleChange}
          required
          className="w-full p-2 border border-gray-300 rounded"
        />
        <input
          type="number"
          name="age"
          placeholder="Age"
          value={formData.age}
          onChange={handleChange}
          required
          className="w-full p-2 border border-gray-300 rounded"
          min="1"
          max="120"
        />
        <select
          name="sex"
          value={formData.sex}
          onChange={handleChange}
          className="w-full p-2 border border-gray-300 rounded"
        >
          <option value="female">Female</option>
          <option value="male">Male</option>
          <option value="other">Other</option>
        </select>
        <input
          type="number"
          name="height_cm"
          placeholder="Height (cm)"
          value={formData.height_cm}
          onChange={handleChange}
          required
          className="w-full p-2 border border-gray-300 rounded"
          min="30"
          max="300"
          step="0.1"
        />
        <input
          type="number"
          name="weight_kg"
          placeholder="Weight (kg)"
          value={formData.weight_kg}
          onChange={handleChange}
          required
          className="w-full p-2 border border-gray-300 rounded"
          min="1"
          max="500"
          step="0.1"
        />
        <select
  name="diet_type"
  value={formData.diet_type || ""}
  onChange={handleChange}
  required
  className="w-full p-2 border border-gray-300 rounded"
>
  <option value="" disabled>Select Diet Type</option>
  <option value="vegetarian">Vegetarian</option>
  <option value="keto">Keto</option>
  <option value="balanced">Balanced</option>
</select>

<select
  name="goal"
  value={formData.goal || ""}
  onChange={handleChange}
  required
  className="w-full p-2 border border-gray-300 rounded"
>
  <option value="" disabled>Select Goal</option>
  <option value="lose_weight">Lose Weight</option>
  <option value="maintain">Maintain</option>
  <option value="gain_weight">Gain Weight</option>
</select>


        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Calculating..." : "Submit"}
        </button>
      </form>

      {result && (
        <p className="mt-4 p-3 bg-green-100 text-green-800 rounded">{result}</p>
      )}
      {error && (
        <p className="mt-4 p-3 bg-red-100 text-red-800 rounded">{error}</p>
      )}
    </div>
  );
}
