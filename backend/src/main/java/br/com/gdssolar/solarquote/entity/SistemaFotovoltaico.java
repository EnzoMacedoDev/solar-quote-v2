package br.com.gdssolar.solarquote.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Sistema dimensionado no orçamento. Os campos painel* guardam uma cópia
 * do painel na data do orçamento: mudanças no cadastro do painel não o afetam.
 */
@Entity
@Table(name = "sistema_fotovoltaico")
@Getter
@Setter
@NoArgsConstructor
public class SistemaFotovoltaico {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "orcamento_id", nullable = false, updatable = false)
    private Orcamento orcamento;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "painel_id", nullable = false)
    private PainelSolar painel;

    @Column(name = "painel_nome", nullable = false, length = 120)
    private String painelNome;

    @Column(name = "painel_fabricante", nullable = false, length = 80)
    private String painelFabricante;

    @Column(name = "painel_potencia_wp", nullable = false)
    private Integer painelPotenciaWp;

    @Column(name = "painel_preco", nullable = false, precision = 12, scale = 2)
    private BigDecimal painelPreco;

    @Column(name = "quantidade_paineis", nullable = false)
    private Integer quantidadePaineis;

    @Column(name = "potencia_total_wp", nullable = false)
    private Long potenciaTotalWp;

    @Column(name = "potencia_kwp", nullable = false, precision = 10, scale = 3)
    private BigDecimal potenciaKwp;

    @Column(name = "geracao_mensal_kwh", nullable = false, precision = 12, scale = 3)
    private BigDecimal geracaoMensalKwh;
}
