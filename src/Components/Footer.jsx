import React from 'react'

const Footer = () => {
  return (
        <footer className="flex justify-center items-center bg-[#054775] text-yellow-300 py-6">
          <div className="text-center">
            <p className="mb-2">For any Technical support Please contact us</p>
            <p>Email: <a href="mailto:jgntechnologies@gmail.com" className="text-white font-bold">Jgntechnologies@gmail.com</a></p>
            <p>Phone: <a href="tel:04442134213" className="text-white font-bold">044 4213 4213</a></p>
            <p>Website: <a href="https://www.jgntechnologies.com/" target="_blank" rel="noopener noreferrer" className="text-white font-bold">Jgntechnologies.com</a></p>
          </div>
        </footer>
      );
}

export default Footer