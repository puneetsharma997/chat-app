import { Button, Form, Image, Input, Spin, Upload, notification } from "antd";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth, db, storage } from "../firebase/firebase";
import UploadIcon from "../img/upload.jpeg";

const RegisterForm = () => {
  const [registerForm] = Form.useForm();
  const [logo, setLogo] = useState(false);
  const [showImage, setShowImage] = useState();
  const [loading, setIsLoading] = useState(false);

  // this state is used for sending image to firebase storage
  const [image, setImage] = useState();

  const navigate = useNavigate();

  // function for submitting the form
  const submitForm = async () => {
    setIsLoading(true);

    const displayName = registerForm.getFieldsValue([
      "display_name",
    ]).display_name;
    const email = registerForm.getFieldsValue(["email"]).email;
    const password = registerForm.getFieldsValue(["password"]).password;
    const file = image;

    try {
      // for registering with email and password
      const response = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      // declaring storage for saving profile pics
      const storageRef = ref(storage, displayName);

      await uploadBytesResumable(storageRef, file).then(() => {
        getDownloadURL(storageRef).then(async (downloadURL) => {
          try {
            await updateProfile(response.user, {
              displayName,
              photoURL: downloadURL,
            });

            // Add a new document in collection "users" for search users functionality
            await setDoc(doc(db, "users", response.user.uid), {
              uid: response.user.uid,
              displayName,
              email,
              photoURL: downloadURL,
            });

            // Add a new document in collection "users chat" for showing contact list
            await setDoc(doc(db, "usersChat", response.user.uid), {});
            setIsLoading(false);
            navigate("/login");
            notification.success({
              message: "Registered successfully. You can login now",
              duration: 2,
            });
          } catch (error) {
            console.log("Error while uplaoding image ", error);
          }
        });
      });
    } catch (error) {
      setIsLoading(false);
      if (error?.code === "auth/email-already-in-use") {
        const args = {
          message: "Email is already registered",
          duration: 1,
        };
        notification.error(args);
      } else {
        const args = {
          message: "Something went wrong",
          duration: 1,
        };
        console.log("Error while signing up", error);
        notification.error(args);
      }
    }
  };

  // for validating image size
  const isValidImage = (file) => {
    const isJPG =
      file.type === "image/jpeg" ||
      file.type === "image/png" ||
      file.type === "image/jpg";
    const isLt2M = file.size / 1024 / 1024 < 2;
    const isGT50K = file.size / 1024 > 1;
    if (!isJPG) {
      notification.error({
        message: "Error",
        description: "Invalid image type. Please upload images as jpg or png.",
      });
      return false;
    }
    if (!isLt2M || !isGT50K) {
      notification.error({
        message: "Error",
        description:
          "Invalid image size. Please upload images between 1 KB to 2 MB.",
      });
      return false;
    }
    return isLt2M && isJPG && isGT50K;
  };

  // for getting base64 image url
  const getBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });

  // function for setting image in upload component
  const handlePreview = async (fileList) => {
    const imageArray = [];
    setImage(fileList?.originFileObj);
    const file = await getBase64(fileList.originFileObj);
    imageArray.push({ uid: fileList.uid, name: fileList.name, file });
    setShowImage(imageArray[0].file);
    setLogo(true);
  };

  // upload props for upload component
  const uploadProps = {
    name: "upload",
    multiple: false,
    action: "https://www.mocky.io/v2/5cc8019d300000980a055e76/",
    onChange: (info) => {
      const { status } = info.file;
      if (status === "done") {
        handlePreview(info.file);
      } else if (status === "error") {
        notification.error({
          message: "Error",
          description: "File could not be loaded.",
          className: "logo-error",
        });
      }
    },
  };

  const spinStyle = {
    position: "absolute",
    top: "50%",
    left: "49%",
    zIndex: "10",
  };

  return (
    <div className="form-container">
      <Spin style={spinStyle} spinning={loading} />
      <Form
        form={registerForm}
        className="form-wrapper"
        validateTrigger="onChange"
        onFinish={submitForm}
      >
        <div className="chat-heading-name-wrapper">
          <p className="app-name">Talkrr</p>
          <p>Talk, share, explore with our chat app!</p>
        </div>
        <span className="heading">Register</span>

        <Form.Item
          name="display_name"
          className={loading ? "display-name disabled" : "display-name"}
          validateFirst
          rules={[
            {
              required: true,
              message: "Please enter your display name",
            },
            {
              min: 2,
              message: "Display name should be minimum 2 character",
            },
            {
              max: 15,
              message: "Display name can have maximum 15 characters",
            },
            {
              required: true,
              message: "Invalid display name",
              pattern: "^[A-Za-z0-9 .]*$",
            },
          ]}
        >
          <Input placeholder="Display name" />
        </Form.Item>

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
            { min: 8, message: "Weak Password" },
            { max: 20, message: "Password can have maximum 20 characters" },
            {
              required: true,
              message: "Password is required",
            },
            {
              pattern: /^((?!.*[\s]))/,
              message: "Password should not have empty space.",
            },
            {
              pattern:
                /^((?!.*[\s])(?=.*[A-Z])(?=.*[!@#$%^&*])(?=.*\d).{8,20})/,
              message:
                "Password should contain uppercase, lowercase, numbers and special characters.",
            },
          ]}
        >
          <Input.Password placeholder="Password" />
        </Form.Item>

        <div
          className={
            loading
              ? "image-upload-container disabled"
              : "image-upload-container"
          }
        >
          {logo ? (
            <Image
              src={showImage}
              alt=""
              className="uploaded-img"
              preview={false}
            />
          ) : (
            <Image
              src={UploadIcon}
              alt=""
              preview={false}
              className="placeholder-img"
              style={{ width: "3.5rem", height: "3.5rem" }}
            />
          )}

          <Form.Item
            name="upload"
            style={{ height: "100%" }}
            key={new Date().getTime()}
            className="upload-image"
          >
            <Upload
              {...uploadProps}
              accept="image/*"
              customRequest={({ onSuccess }) => {
                onSuccess("ok");
              }}
              beforeUpload={isValidImage}
              showUploadList={false}
              multiple={false}
            >
              <button className="logo-upload-btn">Choose a file</button>
            </Upload>
          </Form.Item>
        </div>

        <Button
          htmlType="submit"
          className={loading ? "sign-up-btn disabled" : "sign-up-btn"}
        >
          Sign up
        </Button>

        <p className={loading ? "footer disabled" : "footer"}>
          Already have an account?{" "}
          <Link className="register-login-link" to="/login">
            Login
          </Link>
        </p>
      </Form>
    </div>
  );
};

export default RegisterForm;
