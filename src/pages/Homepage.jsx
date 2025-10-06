import React from 'react'
import Sidebar from '../components/Left-Sidebar/Sidebar.jsx';
import Chat from '../components/Right-Chatbox/Chat.jsx';

const Homepage = () => {
  return (
    <div className="homepage-container">
      <div className="homepage-wrapper">
        <Sidebar />
        <Chat />
      </div>
    </div>
  )
}

export default Homepage;
