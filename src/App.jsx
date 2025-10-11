import InputBox from './components/InputBox'
import './App.css'
import { useEffect, useState } from 'react';

function App() {
  const currencyOptions=[];
  const [amount,setAmount]=useState(0);
  const [from,setFrom]=useState('usd');
  const [to,setTo]=useState('inr');
  const [convertedAmount, setConvertedAmount] = useState(0);
  const [currencyInfo,setCurrencyInfo]=useState({});

  useEffect(() => {
  const fetchRates = () => {
    fetch(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${from}.json`)
      .then((res) => res.json())
      .then((data) => {
        console.log(`Rates updated for ${from.toUpperCase()} at ${new Date().toLocaleTimeString()}`);
        setCurrencyInfo(data[from]);
      })
      .catch((e) => console.log("Error fetching data:", e));
  };

  // Initial fetch
  fetchRates();

  // Set interval for 5 minutes (300,000 ms)
  const intervalId = setInterval(fetchRates, 30);

  // Cleanup interval on component unmount or when "from" changes
  return () => clearInterval(intervalId);
}, [from]);

  
  const swap=()=>{
    setFrom(to)
    setTo(from)
    setConvertedAmount(amount)
    setAmount(convertedAmount)
  }
  const convert = () => {
    setConvertedAmount(amount * currencyInfo[to])
  }
  const options=Object.keys(currencyInfo);
  return (
    <>
     
     <div className='w-full h-screen flex flex-wrap justify-center items-center bg-cover bg-no-repeat'         style={{
            backgroundImage: `url('https://images.pexels.com/photos/3532540/pexels-photo-3532540.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2')`,
        }}>
      <div className="w-full">
          <div className="w-full max-w-md mx-auto border border-gray-60 rounded-lg p-5 backdrop-blur-sm bg-white/30">
           <form onSubmit={(e) => {
                        e.preventDefault();
                        convert()
                       
                    }}> 
          <div className="w-full mb-1">
          <InputBox label="From" currencyOptions={options} selectCurrency={from} onCurrencyChange={(currency) => setFrom(currency)} amount={amount} onAmountChange={(amount) => setAmount(amount)} />
          </div>
          <div className="relative w-full h-0.5">
              <button
                  type="button"
                  className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-white rounded-md bg-blue-600 text-white px-2 py-0.5"
                  onClick={swap}
              >
                  swap
              </button>
          </div>
          <div className="w-full mt-1 mb-1">
          <InputBox label="To" amountDisable currencyOptions={options} selectCurrency={to} onCurrencyChange={(currency) => setTo(currency)} amount={convertedAmount} />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg">
                        Convert {from.toUpperCase()} to {to.toUpperCase()}
          </button>
          </form>
          <p className="text-xs text-white text-center mt-2 opacity-70">
  Exchange rates auto-refresh every 30 ms ⏱️
</p>

          </div>
      </div>    
     </div>
    </>
  )
}

export default App
