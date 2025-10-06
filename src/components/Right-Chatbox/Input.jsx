import {
  arrayUnion,
  doc,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import React, { useContext, useState } from "react";
import { v4 as uuid } from "uuid";
import { AuthContext } from "../../context/AuthContext";
import { ChatContext } from "../../context/ChatContext";
import { db, storage } from "../../firebase/firebase";
import ImageUpload from "../../img/img.png";
import SendBtn from "../../img/send.png";

const Input = () => {
  const { currentUser } = useContext(AuthContext);
  const { data } = useContext(ChatContext);

  const [textMsg, setTextMsg] = useState("");
  const [imageMsg, setImageMsg] = useState(null);

  // for sending text or img messages
  const handleSendMessages = async () => {
    if (imageMsg !== null || imageMsg !== undefined) {
      const storageRef = ref(storage, uuid());

      await uploadBytesResumable(storageRef, imageMsg).then(() => {
        getDownloadURL(storageRef).then(async (downloadURL) => {
          try {
            await updateDoc(doc(db, "chats", data.chatId), {
              messages: arrayUnion({
                id: uuid(),
                textMsg,
                senderId: currentUser.uid,
                date: Timestamp.now(),
                img: downloadURL,
              }),
            });
          } catch (error) {
            console.log("Error while uplaoding image ", error);
          }
        });
      });
    } else {
      await updateDoc(doc(db, "chats", data?.chatId), {
        messages: arrayUnion({
          id: uuid(),
          textMsg,
          senderId: currentUser?.uid,
          date: Timestamp.now(),
        }),
      });
    }

    setTextMsg("");
    setImageMsg(null);

    await updateDoc(doc(db, "usersChat", currentUser?.uid), {
      [data?.chatId + ".lastMessage"]: {
        textMsg,
      },
      [data?.chatId + ".date"]: serverTimestamp(),
    });

    await updateDoc(doc(db, "usersChat", data?.user?.uid), {
      [data?.chatId + ".lastMessage"]: {
        textMsg,
      },
      [data?.chatId + ".date"]: serverTimestamp(),
    });
  };

  return (
    <div
      className={
        !data?.user?.displayName
          ? "input-container disabled"
          : "input-container"
      }
    >
      <input
        type="text"
        placeholder="Write Something"
        onChange={(e) => setTextMsg(e?.target?.value)}
        value={textMsg}
      />

      <div className="send-buttons-wrapper">
        <input
          type="file"
          style={{ display: "none" }}
          id="file"
          onChange={(e) => setImageMsg(e?.target?.files[0])}
        />
        <label htmlFor="file" style={{ cursor: "pointer" }}>
          <img src={ImageUpload} alt="upload" />
        </label>
        <div className="send-btn" onClick={handleSendMessages}>
          <img src={SendBtn} alt="send" />
        </div>
      </div>
    </div>
  );
};

export default Input;
