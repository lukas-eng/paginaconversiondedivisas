import React, { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import './css/grafico.css'

export default function GraficoECharts() {
  const [datos, setDatos] = useState({ fechas: [], valores: [] });
  const [amount, setAmount] = useState(10);
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("");
  const [resultado, setResultado] = useState(null);
  const monedas = [
    "EUR", "USD", "GBP", "JPY", "AUD", "CAD", "CHF", "CNY", "SEK", "NZD",
    "MXN", "SGD", "HKD", "NOK", "KRW", "TRY", "INR", "BRL", "ZAR"
  ]


  // F U N C I O N PARA HACER LA C O N V E R S I O N
  function convert(from, to, amount) {
    if (!to) return;
    fetch(`https://api.frankfurter.dev/v1/latest?base=${from}&symbols=${to}`)
      .then((resp) => resp.json())
      .then((data) => {
        const convertedAmount = (amount * data.rates[to]).toFixed(2);
        setResultado(`${amount} ${from} = ${convertedAmount} ${to}`);
      })
      .catch(() => setResultado("Error en la conversión"));
  }

  // T I E M P O DE C O N S U L T A
  useEffect(() => {
    const final = new Date().toISOString().split("T")[0];
    const inicio  = new Date(Date.now() - 1500 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    const symbols = monedas.filter(m => m !== from).join(',');

    fetch(`https://api.frankfurter.dev/v1/${inicio}..${final}?from=${from}&to=${symbols}`)
      .then(res => res.json())
      .then(data => {
        const fechas = Object.keys(data.rates);
 
        const valores = {};
        monedas.forEach(moneda => {
          if (moneda === from) return; 
          valores[moneda] = fechas.map(fecha => data.rates[fecha][moneda]);
        });
        setDatos({ fechas, valores });
      });
  }, [from]);

    
  const series = Object.entries(datos.valores).map(([moneda, valores]) => ({
    name: moneda,
    type: "line",
    data: valores,
    smooth: true,
  }));


  
  // G R A F I C A
  const opciones = {
    title: { text: `Histórico cambio desde ${from}` },
    tooltip: { trigger: "axis" },
    legend: { data: Object.keys(datos.valores) },
    xAxis: { type: "category", data: datos.fechas },
    yAxis: { type: "value" },
    series,
  };

    return (
      <div style={{ padding: "20px" }} className='container'>
          <h2>Conversor de Divisas</h2>

          <div style={{ marginBottom: "15px" }} className='cositos'>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Cantidad"
              style={{ marginRight: "10px" }}
            />

            <select value={from} onChange={(e) => setFrom(e.target.value)}>
              {monedas.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>

            <select value={to} onChange={(e) => setTo(e.target.value)} style={{ marginLeft: 10 }}>
              <option value="">Convertir a...</option>
              {monedas
                .filter((m) => m !== from)
                .map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
            </select>

            <button onClick={() => convert(from, to, amount)} style={{ marginLeft: "10px" }} disabled={!to || !amount}>Convertir</button>
          </div>

          {resultado && (
            <p style={{ fontWeight: "bold", marginTop: "10px" }}>{resultado}</p>
          )}

          <ReactECharts option={opciones} style={{ height: 400 }} />
      </div>
  );
}
