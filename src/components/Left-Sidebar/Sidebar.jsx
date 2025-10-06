import React from 'react';
import Navbar from './Navbar.jsx';
import ContactList from './ContactList.jsx';
import Search from './Search.jsx';

const Sidebar = () => {
  return (
    <div className="sidebar-container">
      <Navbar />
      <Search />
      <ContactList />
    </div>
  )
}

export default Sidebar;
