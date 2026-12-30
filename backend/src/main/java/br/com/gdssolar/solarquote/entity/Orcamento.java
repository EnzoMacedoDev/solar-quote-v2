package br.com.gdssolar.solarquote.entity;

import br.com.gdssolar.solarquote.domain.enums.StatusOrcamento;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderBy;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orcamento")
@Getter
@Setter
@NoArgsConstructor
public class Orcamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 20, updatable = false)
    private String codigo;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    @Column(name = "local_instalacao", nullable = false, length = 150)
    private String localInstalacao;

    /** DDD + número, só dígitos (opcional). Fica no orçamento: clientes com o mesmo nome são reaproveitados. */
    @Column(length = 11)
    private String telefone;

    /** Se o telefone acima é WhatsApp. Sempre falso quando não há telefone. */
    @Column(name = "telefone_whatsapp", nullable = false)
    private boolean telefoneWhatsapp;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StatusOrcamento status;

    /** Valor pago na entrada (opcional). */
    @Column(name = "valor_entrada", precision = 12, scale = 2)
    private BigDecimal valorEntrada;

    /** Valor pago na instalação (opcional). */
    @Column(name = "valor_instalacao", precision = 12, scale = 2)
    private BigDecimal valorInstalacao;

    @Column(name = "valor_total", nullable = false, precision = 12, scale = 2)
    private BigDecimal valorTotal;

    /** Valor "De" da oferta (opcional). Quando informado, é maior que o valor total. */
    @Column(name = "valor_sem_desconto", precision = 12, scale = 2)
    private BigDecimal valorSemDesconto;

    /** Nome da oferta mostrado no PDF, ex.: "BLACK FRIDAY" (opcional). */
    @Column(name = "nome_oferta", length = 60)
    private String nomeOferta;

    @OneToOne(mappedBy = "orcamento", cascade = CascadeType.ALL, orphanRemoval = true, optional = false)
    private SistemaFotovoltaico sistema;

    @OneToMany(mappedBy = "orcamento", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("ordem ASC")
    private List<ItemOrcamento> itens = new ArrayList<>();

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "criado_por", nullable = false, updatable = false)
    private Usuario criadoPor;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm;

    /** Preenchido na exclusão lógica: o orçamento some das telas mas fica no banco. */
    @Column(name = "excluido_em")
    private Instant excluidoEm;

    public void definirSistema(SistemaFotovoltaico novoSistema) {
        novoSistema.setOrcamento(this);
        this.sistema = novoSistema;
    }

    /** Substitui todos os itens, mantendo a ordem recebida. */
    public void substituirItens(List<ItemOrcamento> novosItens) {
        itens.clear();
        for (int i = 0; i < novosItens.size(); i++) {
            ItemOrcamento item = novosItens.get(i);
            item.setOrcamento(this);
            item.setOrdem(i + 1);
            itens.add(item);
        }
    }

    @PrePersist
    void aoCriar() {
        Instant agora = Instant.now();
        criadoEm = agora;
        atualizadoEm = agora;
    }

    @PreUpdate
    void aoAtualizar() {
        atualizadoEm = Instant.now();
    }
}
