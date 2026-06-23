import { useState, useEffect } from 'react';
import './App.css';
import { api } from './api/api';

interface Produto {
  idProduto: number;
  idCategoria: number;
  nomeProduto: string;
  valor: string;
  dataVencimento: string;
  quantidade: number;
  imagemProduto: string | null;
  dataCad: string;
}

interface ProdutosResponse {
  produtos: Produto[];
}

function App() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    buscarProdutos();
  }, []);

  const buscarProdutos = async () => {
    try {
      setLoading(true);
      setErro('');

      const response = await api.get<ProdutosResponse>('/produtos');

      setProdutos(response.data.produtos);
    } catch (error: any) {
      if (error.code === 'ECONNABORTED') {
        setErro('Tempo de conexão esgotado');
      } else {
        setErro('Erro ao buscar produtos');
      }
    } finally {
      setLoading(false);
    }
  };

  const produtosFiltrados = produtos.filter((p) =>
    p.nomeProduto.toLowerCase().includes(busca.toLowerCase().trim())
  );

  return (
    <section id="center">
      <h1>Produtos</h1>

      <div className="search-wrapper">
        <input
          type="text"
          className="search-input"
          placeholder="Buscar por nome do produto..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        {busca && (
          <button className="search-clear" onClick={() => setBusca('')}>
            x
          </button>
        )}
        <p className="search-count">
          {produtosFiltrados.length === produtos.length
            ? `${produtos.length} produto${produtos.length !== 1 ? 's' : ''}`
            : `${produtosFiltrados.length} de ${produtos.length} produto${produtos.length !== 1 ? 's' : ''}`}
        </p>
      </div>

      {loading && <p>Carregando...</p>}

      {!loading && erro && (
        <p style={{ color: 'red' }}>{erro}</p>
      )}

      {!loading && !erro && produtos.length === 0 && (
        <p>Nenhum produto encontrado.</p>
      )}

      {!loading && !erro && produtosFiltrados.length > 0 && (
        <div className="produtos-grid">
          {produtosFiltrados.map((produto) => (
            <div key={produto.idProduto} className="produto-card">
              <h3>{produto.nomeProduto}</h3>
              <p><strong>Valor:</strong> R$ {produto.valor}</p>
              <p><strong>Quantidade:</strong> {produto.quantidade}</p>
              <p>
                <strong>Vencimento:</strong>{' '}
                {new Date(produto.dataVencimento).toLocaleDateString('pt-BR')}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default App;