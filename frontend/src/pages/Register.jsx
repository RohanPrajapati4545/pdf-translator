import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    contact: "",
    password: "",
    confirm_password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { name, email, contact, password, confirm_password } = formData;

    if (!name || !email || !contact || !password || !confirm_password) {
      Swal.fire({
        icon: "warning",
        title: "Missing fields",
        text: "All fields are required",
      });
      return;
    }

    if (password !== confirm_password) {
      Swal.fire({
        icon: "warning",
        title: "Password mismatch",
        text: "Passwords do not match",
      });
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        "http://localhost:5000/api/user/register",
        formData
      );

      Swal.fire({
        icon: "success",
        title: "Account created",
        text: response.data.msg,
        timer: 1200,
        showConfirmButton: false,
      });

      setFormData({
        name: "",
        email: "",
        contact: "",
        password: "",
        confirm_password: "",
      });

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (error) {
      console.log(error);

      Swal.fire({
        icon: "error",
        title: "Registration failed",
        text:
          error.response?.data?.msg ||
          "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center min-vh-100">
      <div className="card shadow p-4" style={{ width: "450px", borderRadius: "15px" }}>
        <h2 className="text-center mb-2">Create Account</h2>
        <p className="text-center text-muted mb-4">Register a new account</p>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Name</label>
            <input
              type="text"
              name="name"
              className="form-control"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Contact</label>
            <input
              type="tel"
              name="contact"
              className="form-control"
              placeholder="Enter contact number"
              value={formData.contact}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="Enter password"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Confirm Password</label>
            <input
              type="password"
              name="confirm_password"
              className="form-control"
              placeholder="Confirm password"
              value={formData.confirm_password}
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            className="btn w-100 text-white"
            style={{ backgroundColor: "#F97316" }}
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Register"}
          </button>
        </form>

        <div className="text-center mt-4">
          <span>Already have an account? </span>
          <Link
            to="/login"
            style={{ color: "#F97316", textDecoration: "none", fontWeight: "600" }}
          >
            Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;