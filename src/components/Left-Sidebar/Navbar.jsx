import React, { useContext } from 'react';
import MoreSetting from '../../img/more.png';
import { AuthContext } from '../../context/AuthContext';
import AvatarUser from '../../img/avatar_user.png';

const Navbar = () => {
  const { currentUser } = useContext(AuthContext);
  return (
    <div className="navbar-container">
      <div className="nav-user">
        <img src={currentUser?.photoURL ? currentUser?.photoURL : AvatarUser} alt="user-pic" />
        <span>{currentUser?.displayName}{' (You)'}</span>
      </div>
      <div className="top-bar-icons" >
        <img src={MoreSetting} alt="" />
      </div>
    </div>
  )
}

export default Navbar;
