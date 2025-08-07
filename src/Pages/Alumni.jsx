import React from 'react'
import './style.css'
import Header from '../Components/Header'
import { AlumniRegistration } from '../Components/AlumniRegistration'
import Footer from '../Components/Footer'
const Alumni = () => {
  return (
    <>
    <div className=" h-auto  flex items-center justify-center mx-auto pt-2">
    <a href="https://www.sunshineschool.in/" target="_blank" className="flex items-center space-x-3 rtl:space-x-reverse">
        <img src="https://api.sunshinemontessoriecr.in/uploads/Sunshine_Logo_e_e502445fec.png" className="h-24 w-auto" alt="JGN Logo" />
    </a>
  </div>
    <AlumniRegistration/>
    <Footer/>
    </>
  )
}

export default Alumni