// Instructions.jsx
import React, { useState } from "react";
import "../styles/Instructions.css";
import { useAuth } from "../components/authcontext";
import API_URL from "../utils/apiUrl.jsx";
import toast from "react-hot-toast";
export default function Instructions() {
  const { auth } = useAuth(); // ⭐ Token access

  const [formData, setFormData] = useState({
    instruction1: "Till 29 Days Before Check-in-Date -Nill Cancellation",
    instruction2:
      "28 Days to 20 Days Before Check-in-Date-25% Cost Towards Room Package",
    instruction3:
      "19 to 8 Days Before Check-in-Date-50% Cost Towards Room Package",
    instruction4:
      "7 Days Before Check--in-Date -100% Cost Towards Room Package",
    instruction5: "",
    instruction6: "",
    instruction7: "",
    instruction8: "",
    instruction9: "",
    instruction10: "",
    instruction11: "",
    instruction12: "",
  });

  // Handle change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Submit Form
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`http://localhost:4000/instructions/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: auth.token,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Instructions Saved Successfully!");
      } else {
        toast.error(data.message || "Error saving instructions");
      }
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong!");
    }
  };

  return (
    <div className="form-wrapper">
      <form className="instructions-form" onSubmit={handleSubmit}>
        
        {/* Row 1 */}
        <div className="row">
          <div className="col">
            <label>Instruction 1</label>
            <input
              type="text"
              name="instruction1"
              value={formData.instruction1}
              onChange={handleChange}
            />
          </div>
          <div className="col">
            <label>Instruction 7</label>
            <input
              type="text"
              name="instruction7"
              value={formData.instruction7}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Row 2 */}
        <div className="row">
          <div className="col">
            <label>Instruction 2</label>
            <input
              type="text"
              name="instruction2"
              value={formData.instruction2}
              onChange={handleChange}
            />
          </div>
          <div className="col">
            <label>Instruction 8</label>
            <input
              type="text"
              name="instruction8"
              value={formData.instruction8}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Row 3 */}
        <div className="row">
          <div className="col">
            <label>Instruction 3</label>
            <input
              type="text"
              name="instruction3"
              value={formData.instruction3}
              onChange={handleChange}
            />
          </div>
          <div className="col">
            <label>Instruction 9</label>
            <input
              type="text"
              name="instruction9"
              value={formData.instruction9}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Row 4 */}
        <div className="row">
          <div className="col">
            <label>Instruction 4</label>
            <input
              type="text"
              name="instruction4"
              value={formData.instruction4}
              onChange={handleChange}
            />
          </div>
          <div className="col">
            <label>Instruction 10</label>
            <input
              type="text"
              name="instruction10"
              value={formData.instruction10}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Row 5 */}
        <div className="row">
          <div className="col">
            <label>Instruction 5</label>
            <input
              type="text"
              name="instruction5"
              value={formData.instruction5}
              onChange={handleChange}
            />
          </div>
          <div className="col">
            <label>Instruction 11</label>
            <input
              type="text"
              name="instruction11"
              value={formData.instruction11}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Row 6 */}
        <div className="row">
          <div className="col">
            <label>Instruction 6</label>
            <input
              type="text"
              name="instruction6"
              value={formData.instruction6}
              onChange={handleChange}
            />
          </div>
          <div className="col">
            <label>Instruction 12</label>
            <input
              type="text"
              name="instruction12"
              value={formData.instruction12}
              onChange={handleChange}
            />
          </div>
        </div>

        <button type="submit" className="submit-btn">
          Submit
        </button>
      </form>
    </div>
  );
}
