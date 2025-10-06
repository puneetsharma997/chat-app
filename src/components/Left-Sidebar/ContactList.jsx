import React, { useContext, useEffect, useState } from 'react';
import { doc, onSnapshot } from "firebase/firestore";
import { db } from '../../firebase/firebase';
import { AuthContext } from '../../context/AuthContext';
import { ChatContext } from '../../context/ChatContext';
import AvatarUser from '../../img/avatar_user.png';

const ContactList = () => {
  const [chatList, setChatList] = useState([]);

  const { currentUser } = useContext(AuthContext);
  const { dispatch } = useContext(ChatContext);

  useEffect(() => {
    const getChatList = () => {
      const unsub = onSnapshot(doc(db, "usersChat", currentUser?.uid), (doc) => {
        setChatList(doc?.data());
      });
  
      return () => {
        unsub();
      };
    }

    currentUser?.uid && getChatList();
    
  }, [currentUser?.uid]);

  const handleSelectUser = (userInfo) => {
    dispatch({ type: "CHANGE_USER", payload: userInfo})
  };

  return (
    <div className="contact-list-container">
      {
        Object.entries(chatList)?.sort((a,b) => b[1]?.date - a[1]?.date)?.map((chat) => (
          <div className="users-chat" key={chat[0]} onClick={() => handleSelectUser(chat[1]?.userInfo)}>
            <img src={chat[1]?.userInfo?.photoURL ? chat[1]?.userInfo?.photoURL : AvatarUser} alt="profile" />
            
            <div className="users-chat-info">
              <span>{chat[1]?.userInfo?.displayName ? chat[1]?.userInfo?.displayName : 'User'}</span>
              <p>{chat[1]?.lastMessage?.textMsg}</p>
            </div>
          </div>
        ))
      }
    </div>
  )
}

export default ContactList;
