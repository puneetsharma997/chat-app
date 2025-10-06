import React, { useContext } from 'react';
import Messages from './Messages.jsx';
import Input from './Input.jsx';
import { signOut } from 'firebase/auth';
import { auth } from '../../firebase/firebase.js';
import { ChatContext } from '../../context/ChatContext.js';

const Chat = () => {
  const { data } = useContext(ChatContext);

  // function for logging out
  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <div className="chat-container">
      <div className="chat-top-bar">
        <div className="chat-top-bar-name-image">
          {data?.user?.photoURL && <img src={data?.user?.photoURL} alt="pic" />}
          <span>{data?.user?.displayName}</span>
        </div>
        <button onClick={handleLogout}>Logout</button>
      </div>
      
      <Messages />
      <Input />
    </div>
  )
}

export default Chat;