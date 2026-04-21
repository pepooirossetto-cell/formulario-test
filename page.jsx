"use client";

import React, { useState, useEffect } from 'react';

const CurriculoApp = () => {
  const [currentMode, setCurrentMode] = useState('form'); // 'form' ou 'admin'
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [formData, setFormData] = useState({
    nomeCompleto: '',
    bairro: '',
    cor: '',
    genero: '',
    expectativaSalarial: '',
    experiencias: [],
    formacao: [],
    resumo: '',
    linkedinUrl: '',
  });
  const [currentExperiencia, setCurrentExperiencia] = useState({ titulo: '', anos: '' });
  const [currentFormacao, setCurrentFormacao] = useState({ curso: '', instituicao: '', ano: '' });
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [sortBy, setSortBy] = useState('score'); // 'score', 'nome', 'data'
  const [filterColor, setFilterColor] = useState('todos');
  const [filterGenero, setFilterGenero] = useState('todos');

  // Carregar dados do localStorage
  useEffect(() => {
    const savedCandidates = localStorage.getItem('candidates');
    const savedPassword = localStorage.getItem('adminPassword');
    if (savedCandidates) setCandidates(JSON.parse(savedCandidates));
    if (savedPassword) setAdminPassword(savedPassword);
  }, []);

  // Calcular score de diversidade e mérito
  const calcularScore = (candidate) => {
    let score = 0;
    const pesos = {
      cor: { preto: 2.5, pardo: 2, asiatico: 1, branco: 0.5, outro: 1.5 },
      genero: { feminino: 2, nao_binario: 1.8, masculino: 0 },
      experiencia: 1,
      formacao: 1.2,
      salario: 0.5,
    };

    // Peso de cor (diversidade)
    if (candidate.cor) {
      score += (pesos.cor[candidate.cor.toLowerCase()] || 1) * 10;
    }

    // Peso de gênero
    if (candidate.genero) {
      score += (pesos.genero[candidate.genero.toLowerCase()] || 0) * 10;
    }

    // Experiências (máximo 30 pontos)
    const experienciaPoints = Math.min(candidate.experiencias?.length || 0, 8) * 3.75;
    score += experienciaPoints;

    // Formação (máximo 20 pontos)
    const formacaoPoints = Math.min(candidate.formacao?.length || 0, 5) * 4;
    score += formacaoPoints;

    // Bônus por presença de LinkedIn
    if (candidate.linkedinUrl) {
      score += 5;
    }

    // Bônus por resumo completo
    if (candidate.resumo && candidate.resumo.length > 50) {
      score += 5;
    }

    return Math.round(score * 10) / 10;
  };

  // Adicionar experiência
  const adicionarExperiencia = () => {
    if (currentExperiencia.titulo.trim()) {
      setFormData({
        ...formData,
        experiencias: [...formData.experiencias, currentExperiencia],
      });
      setCurrentExperiencia({ titulo: '', anos: '' });
    }
  };

  // Remover experiência
  const removerExperiencia = (index) => {
    setFormData({
      ...formData,
      experiencias: formData.experiencias.filter((_, i) => i !== index),
    });
  };

  // Adicionar formação
  const adicionarFormacao = () => {
    if (currentFormacao.curso.trim()) {
      setFormData({
        ...formData,
        formacao: [...formData.formacao, currentFormacao],
      });
      setCurrentFormacao({ curso: '', instituicao: '', ano: '' });
    }
  };

  // Remover formação
  const removerFormacao = (index) => {
    setFormData({
      ...formData,
      formacao: formData.formacao.filter((_, i) => i !== index),
    });
  };

  // Enviar formulário
  const handleSubmit = (e) => {
    e.preventDefault();
    const candidate = {
      ...formData,
      id: Date.now(),
      data: new Date().toLocaleDateString('pt-BR'),
      score: 0, // Será calculado ao visualizar
    };
    const newCandidates = [...candidates, candidate];
    setCandidates(newCandidates);
    localStorage.setItem('candidates', JSON.stringify(newCandidates));
    
    // Resetar form
    setFormData({
      nomeCompleto: '',
      bairro: '',
      cor: '',
      genero: '',
      expectativaSalarial: '',
      experiencias: [],
      formacao: [],
      resumo: '',
      linkedinUrl: '',
    });
    setSubmitSuccess(true);
    setTimeout(() => setSubmitSuccess(false), 3000);
  };

  // Autenticar
  const handleLogin = () => {
    if (loginPassword === adminPassword && adminPassword) {
      setIsAuthenticated(true);
      setLoginPassword('');
    } else {
      alert('Senha incorreta');
    }
  };

  // Definir senha inicial
  const handleSetPassword = () => {
    if (adminPassword && loginPassword === adminPassword) {
      localStorage.setItem('adminPassword', adminPassword);
      alert('Senha configurada com sucesso!');
      setIsAuthenticated(true);
      setLoginPassword('');
    }
  };

  // Filtrar e ordenar candidatos
  const candidatosFiltrados = candidates
    .map(c => ({ ...c, score: calcularScore(c) }))
    .filter(c => {
      if (filterColor !== 'todos' && c.cor.toLowerCase() !== filterColor) return false;
      if (filterGenero !== 'todos' && c.genero.toLowerCase() !== filterGenero) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'score') return b.score - a.score;
      if (sortBy === 'nome') return a.nomeCompleto.localeCompare(b.nomeCompleto);
      if (sortBy === 'data') return b.id - a.id;
      return 0;
    });

  // Exportar como JSON
  const exportarDados = () => {
    const dataStr = JSON.stringify(candidatosFiltrados, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `candidatos-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const glassPageStyle = {
    minHeight: '100vh',
    padding: '32px 16px',
    fontFamily: '"SF Pro Display", "Segoe UI", sans-serif',
    background: `
      radial-gradient(circle at top left, rgba(255,255,255,0.42), transparent 28%),
      radial-gradient(circle at 85% 18%, rgba(135, 198, 255, 0.28), transparent 22%),
      radial-gradient(circle at 50% 100%, rgba(255, 181, 197, 0.2), transparent 30%),
      linear-gradient(145deg, #eff5ff 0%, #dbe7ff 35%, #d2dcff 60%, #edf4ff 100%)
    `,
    position: 'relative',
    overflow: 'hidden',
  };

  const glassOrbStyle = (size, top, left, right) => ({
    position: 'absolute',
    width: size,
    height: size,
    top,
    left,
    right,
    borderRadius: '999px',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.72), rgba(255,255,255,0.12))',
    border: '1px solid rgba(255,255,255,0.45)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.85), 0 30px 80px rgba(120, 144, 255, 0.22)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    pointerEvents: 'none',
  });

  const glassCardStyle = {
    position: 'relative',
    zIndex: 1,
    maxWidth: '760px',
    margin: '0 auto',
    padding: '32px',
    borderRadius: '32px',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.72), rgba(255,255,255,0.38))',
    border: '1px solid rgba(255,255,255,0.5)',
    boxShadow: '0 24px 80px rgba(95, 116, 173, 0.22), inset 0 1px 0 rgba(255,255,255,0.78)',
    backdropFilter: 'blur(28px) saturate(145%)',
    WebkitBackdropFilter: 'blur(28px) saturate(145%)',
  };

  const heroChipStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 14px',
    borderRadius: '999px',
    background: 'rgba(255,255,255,0.44)',
    border: '1px solid rgba(255,255,255,0.55)',
    color: '#5f6f96',
    fontSize: '12px',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    marginBottom: '18px',
  };

  const sectionCardStyle = {
    padding: '20px',
    borderRadius: '24px',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.54), rgba(255,255,255,0.24))',
    border: '1px solid rgba(255,255,255,0.46)',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.72)',
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '8px',
    fontSize: '13px',
    fontWeight: '600',
    color: '#41506f',
    letterSpacing: '0.02em',
  };

  const fieldStyle = {
    width: '100%',
    padding: '14px 16px',
    borderRadius: '18px',
    border: '1px solid rgba(126, 145, 185, 0.25)',
    background: 'rgba(248, 251, 255, 0.62)',
    color: '#24324d',
    fontSize: '15px',
    outline: 'none',
    boxSizing: 'border-box',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.85)',
  };

  const softButtonStyle = {
    border: '1px solid rgba(255,255,255,0.48)',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.72), rgba(255,255,255,0.32))',
    color: '#3f4e72',
    borderRadius: '18px',
    padding: '12px 16px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.9)',
  };

  const primaryButtonStyle = {
    border: '1px solid rgba(255,255,255,0.22)',
    background: 'linear-gradient(135deg, #7fa8ff 0%, #5d7cff 48%, #87c7ff 100%)',
    color: 'white',
    borderRadius: '20px',
    padding: '14px 18px',
    cursor: 'pointer',
    fontSize: '15px',
    fontWeight: '700',
    boxShadow: '0 18px 36px rgba(93, 124, 255, 0.28)',
  };

  const listItemStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 12px',
    borderRadius: '16px',
    marginBottom: '10px',
    background: 'rgba(255,255,255,0.45)',
    border: '1px solid rgba(255,255,255,0.42)',
    color: '#41506f',
    fontSize: '13px',
  };

  // ========== FORMULARIO ==========
  if (currentMode === 'form') {
    return (
      <div style={glassPageStyle}>
        <div style={glassOrbStyle('240px', '-60px', '-70px')} />
        <div style={glassOrbStyle('180px', '120px', undefined, '8%')} />
        <div style={glassOrbStyle('280px', undefined, '12%', '-120px')} />

        <div style={glassCardStyle}>
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <div style={heroChipStyle}>Formulario</div>
            <h1 style={{ textAlign: 'center', color: '#20304f', marginBottom: '0.85rem', fontSize: 'clamp(32px, 5vw, 44px)', lineHeight: 1.05 }}>
              Formulario de Curriculo
            </h1>
            <p style={{ textAlign: 'center', color: '#5e6d8d', margin: '0 auto 2rem', maxWidth: '540px', fontSize: '15px', lineHeight: 1.6 }}>
              Preencha todos os campos. Seu curriculo sera avaliado com um sistema inclusivo.
            </p>
          </div>

          {submitSuccess && (
            <div style={{ background: 'linear-gradient(180deg, rgba(231,255,242,0.88), rgba(208,248,228,0.66))', color: '#215c43', padding: '14px 16px', borderRadius: '18px', marginBottom: '1rem', textAlign: 'center', border: '1px solid rgba(117, 199, 155, 0.35)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.85)' }}>
              Curriculo enviado com sucesso!
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div style={sectionCardStyle}>
              <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
                <div>
                  <label style={labelStyle}>Nome Completo</label>
                  <input type="text" required value={formData.nomeCompleto} onChange={(e) => setFormData({ ...formData, nomeCompleto: e.target.value })} style={fieldStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Bairro</label>
                  <input type="text" required value={formData.bairro} onChange={(e) => setFormData({ ...formData, bairro: e.target.value })} style={fieldStyle} />
                </div>
              </div>
            </div>

            <div style={sectionCardStyle}>
              <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
                <div>
                  <label style={labelStyle}>Cor/Raca</label>
                  <select required value={formData.cor} onChange={(e) => setFormData({ ...formData, cor: e.target.value })} style={fieldStyle}>
                    <option value="">Selecione...</option>
                    <option value="branco">Branco</option>
                    <option value="preto">Preto</option>
                    <option value="pardo">Pardo</option>
                    <option value="asiatico">Asiatico</option>
                    <option value="outro">Outro</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Genero</label>
                  <select required value={formData.genero} onChange={(e) => setFormData({ ...formData, genero: e.target.value })} style={fieldStyle}>
                    <option value="">Selecione...</option>
                    <option value="masculino">Masculino</option>
                    <option value="feminino">Feminino</option>
                    <option value="nao_binario">Nao Binario</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Expectativa Salarial</label>
                  <input type="number" required value={formData.expectativaSalarial} onChange={(e) => setFormData({ ...formData, expectativaSalarial: e.target.value })} style={fieldStyle} />
                </div>
              </div>
            </div>

            <div style={sectionCardStyle}>
              <label style={labelStyle}>Experiencias Profissionais</label>
              <div style={{ display: 'grid', gap: '8px', gridTemplateColumns: 'minmax(0, 1fr) 90px 68px', marginBottom: '1rem' }}>
                <input type="text" placeholder="Cargo/Funcao" value={currentExperiencia.titulo} onChange={(e) => setCurrentExperiencia({ ...currentExperiencia, titulo: e.target.value })} style={{ ...fieldStyle, flex: 1 }} />
                <input type="number" placeholder="Anos" min="0" max="60" value={currentExperiencia.anos} onChange={(e) => setCurrentExperiencia({ ...currentExperiencia, anos: e.target.value })} style={{ ...fieldStyle, width: '90px' }} />
                <button type="button" onClick={adicionarExperiencia} style={primaryButtonStyle}>+</button>
              </div>
              <div>
                {formData.experiencias.map((exp, idx) => (
                  <div key={idx} style={listItemStyle}>
                    <span>{exp.titulo} ({exp.anos} anos)</span>
                    <button type="button" onClick={() => removerExperiencia(idx)} style={{ background: 'rgba(255,255,255,0.72)', color: '#9d4960', border: '1px solid rgba(255,255,255,0.52)', borderRadius: '10px', padding: '4px 8px', cursor: 'pointer', fontSize: '12px' }}>
                      x
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div style={sectionCardStyle}>
              <label style={labelStyle}>Formacao Academica</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '1rem' }}>
                <input type="text" placeholder="Curso" value={currentFormacao.curso} onChange={(e) => setCurrentFormacao({ ...currentFormacao, curso: e.target.value })} style={fieldStyle} />
                <div style={{ display: 'grid', gap: '8px', gridTemplateColumns: 'minmax(0, 1fr) 90px 68px' }}>
                  <input type="text" placeholder="Instituicao" value={currentFormacao.instituicao} onChange={(e) => setCurrentFormacao({ ...currentFormacao, instituicao: e.target.value })} style={{ ...fieldStyle, flex: 1 }} />
                  <input type="number" placeholder="Ano" min="1950" max={new Date().getFullYear()} value={currentFormacao.ano} onChange={(e) => setCurrentFormacao({ ...currentFormacao, ano: e.target.value })} style={{ ...fieldStyle, width: '90px' }} />
                  <button type="button" onClick={adicionarFormacao} style={primaryButtonStyle}>+</button>
                </div>
              </div>
              <div>
                {formData.formacao.map((form, idx) => (
                  <div key={idx} style={listItemStyle}>
                    <span>{form.curso} - {form.instituicao} ({form.ano})</span>
                    <button type="button" onClick={() => removerFormacao(idx)} style={{ background: 'rgba(255,255,255,0.72)', color: '#9d4960', border: '1px solid rgba(255,255,255,0.52)', borderRadius: '10px', padding: '4px 8px', cursor: 'pointer', fontSize: '12px' }}>
                      x
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div style={sectionCardStyle}>
              <label style={labelStyle}>Resumo Profissional</label>
              <textarea value={formData.resumo} onChange={(e) => setFormData({ ...formData, resumo: e.target.value })} placeholder="Conte um pouco sobre voce..." style={{ ...fieldStyle, minHeight: '120px', fontFamily: 'inherit' }} />
            </div>

            <div style={sectionCardStyle}>
              <label style={labelStyle}>Link do Perfil LinkedIn (opcional)</label>
              <input type="url" value={formData.linkedinUrl} onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })} placeholder="https://linkedin.com/in/seu-perfil" style={fieldStyle} />
            </div>

            <button type="submit" style={{ ...primaryButtonStyle, padding: '16px', fontSize: '16px', marginTop: '1rem' }}>
              Enviar Curriculo
            </button>
          </form>

          <button onClick={() => setCurrentMode('admin')} style={{ width: '100%', marginTop: '1rem', ...softButtonStyle, padding: '14px', fontSize: '13px' }}>
            Acessar Painel de Administracao
          </button>
        </div>
      </div>
    );
  }
  // ========== ADMIN ==========
  if (!isAuthenticated) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '2rem 1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div style={{
          maxWidth: '400px',
          width: '100%',
          background: 'white',
          borderRadius: '12px',
          padding: '2rem',
          boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
        }}>
          <h1 style={{ textAlign: 'center', color: '#333', marginBottom: '2rem' }}>
            🔐 Painel de Administração
          </h1>

          {!adminPassword ? (
            <div>
              <p style={{ color: '#666', marginBottom: '1rem', textAlign: 'center' }}>
                Configure uma senha para o painel:
              </p>
              <input
                type="password"
                placeholder="Digite a senha"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  marginBottom: '1rem',
                  boxSizing: 'border-box',
                }}
              />
              <input
                type="password"
                placeholder="Confirme a senha"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  marginBottom: '1rem',
                  boxSizing: 'border-box',
                }}
              />
              <button
                onClick={handleSetPassword}
                style={{
                  width: '100%',
                  padding: '10px',
                  background: '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
              >
                Configurar Senha
              </button>
            </div>
          ) : (
            <div>
              <p style={{ color: '#666', marginBottom: '1rem', textAlign: 'center' }}>
                Digite sua senha para acessar:
              </p>
              <input
                type="password"
                placeholder="Senha"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  marginBottom: '1rem',
                  boxSizing: 'border-box',
                }}
              />
              <button
                onClick={handleLogin}
                style={{
                  width: '100%',
                  padding: '10px',
                  background: '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  marginBottom: '0.5rem',
                }}
              >
                Acessar
              </button>
            </div>
          )}

          <button
            onClick={() => setCurrentMode('form')}
            style={{ width: '100%', marginTop: '1rem', ...softButtonStyle, padding: '14px', fontSize: '13px' }}
          >
            Voltar ao Formulário
          </button>
        </div>
      </div>
    );
  }

  // ========== PAINEL ADMIN ==========
  return (
    <div style={{
      minHeight: '100vh',
      background: '#f5f5f5',
      padding: '2rem 1rem',
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem',
          background: 'white',
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}>
          <h1 style={{ color: '#333' }}>📊 Painel de Candidatos</h1>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={exportarDados}
              style={{
                padding: '10px 15px',
                background: '#27ae60',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              📥 Exportar JSON
            </button>
            <button
              onClick={() => {
                setIsAuthenticated(false);
                setCurrentMode('form');
              }}
              style={{
                padding: '10px 15px',
                background: '#e74c3c',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              Sair
            </button>
          </div>
        </div>

        {/* Stats */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem',
        }}>
          <div style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '8px',
            textAlign: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
          }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#667eea' }}>
              {candidates.length}
            </div>
            <div style={{ color: '#666', fontSize: '14px', marginTop: '0.5rem' }}>
              Total de Candidatos
            </div>
          </div>

          <div style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '8px',
            textAlign: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
          }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#27ae60' }}>
              {candidates.filter(c => c.cor.toLowerCase() === 'preto' || c.cor.toLowerCase() === 'pardo').length}
            </div>
            <div style={{ color: '#666', fontSize: '14px', marginTop: '0.5rem' }}>
              Pretos e Pardos
            </div>
          </div>

          <div style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '8px',
            textAlign: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
          }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#e74c3c' }}>
              {candidates.filter(c => c.genero.toLowerCase() === 'feminino').length}
            </div>
            <div style={{ color: '#666', fontSize: '14px', marginTop: '0.5rem' }}>
              Mulheres
            </div>
          </div>
        </div>

        {/* Filtros e Ordenação */}
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '8px',
          marginBottom: '2rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
        }}>
          <h3 style={{ marginTop: 0, color: '#333' }}>Filtros e Ordenação</h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1rem',
          }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 'bold' }}>
                Ordenar por:
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                }}
              >
                <option value="score">Score (maior primeiro)</option>
                <option value="nome">Nome (A-Z)</option>
                <option value="data">Data de Envio (mais recente)</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 'bold' }}>
                Filtrar por Cor:
              </label>
              <select
                value={filterColor}
                onChange={(e) => setFilterColor(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                }}
              >
                <option value="todos">Todas</option>
                <option value="branco">Branco</option>
                <option value="preto">Preto</option>
                <option value="pardo">Pardo</option>
                <option value="asiatico">Asiático</option>
                <option value="outro">Outro</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '14px', fontWeight: 'bold' }}>
                Filtrar por Gênero:
              </label>
              <select
                value={filterGenero}
                onChange={(e) => setFilterGenero(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                }}
              >
                <option value="todos">Todos</option>
                <option value="masculino">Masculino</option>
                <option value="feminino">Feminino</option>
                <option value="nao_binario">Não Binário</option>
              </select>
            </div>
          </div>
        </div>

        {/* Lista de Candidatos */}
        <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
          {candidatosFiltrados.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#999' }}>
              Nenhum candidato encontrado com esses filtros.
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9f9f9', borderBottom: '2px solid #ddd' }}>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#333' }}>Score</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#333' }}>Nome</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#333' }}>Cor</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#333' }}>Gênero</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#333' }}>Experiências</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#333' }}>Formações</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#333' }}>Salário</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#333' }}>LinkedIn</th>
                  <th style={{ padding: '12px', textAlign: 'left', fontWeight: 'bold', color: '#333' }}>Data</th>
                </tr>
              </thead>
              <tbody>
                {candidatosFiltrados.map((candidate, idx) => (
                  <tr
                    key={candidate.id}
                    style={{
                      borderBottom: '1px solid #eee',
                      background: idx % 2 === 0 ? '#fafafa' : 'white',
                    }}
                  >
                    <td style={{ padding: '12px', fontWeight: 'bold', color: '#667eea', fontSize: '18px' }}>
                      {candidate.score}
                    </td>
                    <td style={{ padding: '12px', color: '#333' }}>
                      <strong>{candidate.nomeCompleto}</strong>
                      <div style={{ fontSize: '12px', color: '#999', marginTop: '2px' }}>
                        📍 {candidate.bairro}
                      </div>
                    </td>
                    <td style={{ padding: '12px', color: '#666' }}>{candidate.cor}</td>
                    <td style={{ padding: '12px', color: '#666' }}>{candidate.genero}</td>
                    <td style={{ padding: '12px', color: '#666' }}>
                      {candidate.experiencias.length}
                    </td>
                    <td style={{ padding: '12px', color: '#666' }}>
                      {candidate.formacao.length}
                    </td>
                    <td style={{ padding: '12px', color: '#666' }}>
                      R$ {parseFloat(candidate.expectativaSalarial).toLocaleString('pt-BR')}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      {candidate.linkedinUrl ? (
                        <a
                          href={candidate.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#667eea', textDecoration: 'none' }}
                        >
                          🔗
                        </a>
                      ) : (
                        <span style={{ color: '#ccc' }}>-</span>
                      )}
                    </td>
                    <td style={{ padding: '12px', color: '#999', fontSize: '12px' }}>
                      {candidate.data}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Detalhes expandidos */}
        {candidatosFiltrados.length > 0 && (
          <div style={{ marginTop: '2rem' }}>
            <h2 style={{ color: '#333', marginBottom: '1rem' }}>Detalhes Completos</h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '1.5rem',
            }}>
              {candidatosFiltrados.map((candidate) => (
                <div
                  key={candidate.id}
                  style={{
                    background: 'white',
                    padding: '1.5rem',
                    borderRadius: '8px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                    border: `3px solid ${
                      candidate.score >= 80 ? '#27ae60' :
                      candidate.score >= 60 ? '#f39c12' : '#e74c3c'
                    }`,
                  }}
                >
                  <div style={{ marginBottom: '1rem' }}>
                    <h3 style={{ margin: 0, color: '#333' }}>{candidate.nomeCompleto}</h3>
                    <p style={{ margin: '0.5rem 0 0', fontSize: '13px', color: '#999' }}>
                      Score: {candidate.score}
                    </p>
                  </div>

                  <div style={{ fontSize: '13px', lineHeight: '1.6', color: '#666' }}>
                    <p><strong>Bairro:</strong> {candidate.bairro}</p>
                    <p><strong>Cor:</strong> {candidate.cor}</p>
                    <p><strong>Gênero:</strong> {candidate.genero}</p>
                    <p><strong>Salário:</strong> R$ {parseFloat(candidate.expectativaSalarial).toLocaleString('pt-BR')}</p>

                    {candidate.experiencias.length > 0 && (
                      <div>
                        <strong>Experiências:</strong>
                        <ul style={{ margin: '0.5rem 0', paddingLeft: '20px' }}>
                          {candidate.experiencias.map((exp, idx) => (
                            <li key={idx}>{exp.titulo} ({exp.anos} anos)</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {candidate.formacao.length > 0 && (
                      <div>
                        <strong>Formação:</strong>
                        <ul style={{ margin: '0.5rem 0', paddingLeft: '20px' }}>
                          {candidate.formacao.map((form, idx) => (
                            <li key={idx}>{form.curso} - {form.instituicao} ({form.ano})</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {candidate.resumo && (
                      <div>
                        <strong>Resumo:</strong>
                        <p style={{ margin: '0.5rem 0', fontStyle: 'italic' }}>
                          "{candidate.resumo}"
                        </p>
                      </div>
                    )}

                    {candidate.linkedinUrl && (
                      <p>
                        <strong>LinkedIn:</strong>{' '}
                        <a href={candidate.linkedinUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#667eea' }}>
                          Ver Perfil
                        </a>
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CurriculoApp;

