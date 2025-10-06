import { Button, Form, Input, Spin, notification } from "antd";
import { signInWithEmailAndPassword } from "firebase/auth";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase/firebase";

const LoginForm = () => {
  const [loginForm] = Form.useForm();
  const [loading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const submitForm = async () => {
    setIsLoading(true);
    const email = loginForm.getFieldsValue(["email"]).email;
    const password = loginForm.getFieldsValue(["password"]).password;
    try {
      // for logging in with email and password
      await signInWithEmailAndPassword(auth, email, password);
      setIsLoading(false);
      notification.success({
        message: "Logged in successfully",
        duration: 1,
      });
      navigate("/");
    } catch (error) {
      setIsLoading(false);
      if (error?.code === "auth/user-not-found") {
        const args = {
          message: "User not found",
          duration: 1,
        };
        notification.error(args);
      } else if (error?.code === "auth/wrong-password") {
        const args = {
          message: "Incorrect password",
          duration: 1,
        };
        notification.error(args);
      } else {
        const args = {
          message: "Something went wrong",
          duration: 1,
        };
        console.log("Error while logging in", error);
        notification.error(args);
      }
    }
  };

  const spinStyle = {
    position: "absolute",
    top: "50%",
    left: "49%",
    zIndex: "10",
  };

  return (
    <div className="form-container">
      <Spin style={spinStyle} spinning={loading} size="large" />
      <Form
        form={loginForm}
        className="form-wrapper"
        validateTrigger="onChange"
        onFinish={submitForm}
      >
        <div className="chat-heading-name-wrapper">
          <p className="app-name">Talkrr</p>
          <p>Talk, share, explore with our chat app!</p>
        </div>
        <span className="heading">Login</span>

        <Form.Item
          name="email"
          className={loading ? "email disabled" : "email"}
          validateFirst
          rules={[
            {
              required: true,
              message: "Please enter your email",
            },
            {
              max: 100,
              message: "Email ID can have maximum 100 characters",
            },
            {
              required: true,
              pattern:
                /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
              message: "Invalid email",
            },
          ]}
        >
          <Input placeholder="Email" />
        </Form.Item>

        <Form.Item
          name="password"
          className={loading ? "password disabled" : "password"}
          validateFirst
          rules={[
            {
              required: true,
              message: "Password is required",
            },
            {
              pattern: /^((?!.*[\s]))/,
              message: "Password should not have empty space.",
            },
          ]}
        >
          <Input.Password placeholder="Password" />
        </Form.Item>

        <Button
          htmlType="submit"
          className={loading ? "sign-up-btn disabled" : "sign-up-btn"}
        >
          Sign in
        </Button>

        <p className={loading ? "disabled footer" : "footer"}>
          Don't have an account?{" "}
          <Link className="register-login-link" to="/register">
            Register
          </Link>
        </p>
      </Form>
    </div>
  );
};

export default LoginForm;
