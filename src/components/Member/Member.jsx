import React from 'react'

const Member = (props) => {
  return (
    <div className='select-none flex flex-col justify-center items-center'>
      <img src={props.avatar} alt="" className='md:w-[230px] md:h-[230px] h-[161px] w-[161px] shadow-md' />
      <div className='flex flex-col items-center md:gap-2 gap-1 mt-2'>
        <h2 className='text-center text-lg font-semibold'>{props.name}</h2>
        <p className='text-center text-sm font-light'>{props.department1}</p>
        <p className='text-center text-sm font-light'>{props.department2}</p>
        {props.department && <p className='text-center text-sm font-light'>{props.department}</p>}

        <div className='flex items-center justify-center gap-2'>
          <img src="/linkedin.svg" alt="" onClick={() => { window.open(props.linkedIn) }} className="hover:cursor-pointer h-[20px] w-[20px]" />

          <a href={`mailto:${props.mail}`}>
            <img src="/mail.svg" alt="" className="hover:cursor-pointer h-[20px] w-[20px]" />
          </a>
        </div>
      </div>
    </div>
  )
}

export default Member
