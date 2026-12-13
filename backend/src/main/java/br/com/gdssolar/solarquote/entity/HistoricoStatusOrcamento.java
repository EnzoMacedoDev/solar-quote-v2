package br.com.gdssolar.solarquote.entity;

import br.com.gdssolar.solarquote.domain.enums.StatusOrcamento;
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
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

/** Uma mudança de status. status_anterior é nulo no registro de criação. */
@Entity
@Table(name = "historico_status_orcamento")
@Getter
@Setter
@NoArgsConstructor
public class HistoricoStatusOrcamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "orcamento_id", nullable = false, updatable = false)
    private Orcamento orcamento;

    @Enumerated(EnumType.STRING)
    @Column(name = "status_anterior", length = 30, updatable = false)
    private StatusOrcamento statusAnterior;

    @Enumerated(EnumType.STRING)
    @Column(name = "status_novo", nullable = false, length = 30, updatable = false)
    private StatusOrcamento statusNovo;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false, updatable = false)
    private Usuario usuario;

    @Column(name = "alterado_em", nullable = false, updatable = false)
    private Instant alteradoEm;

    public HistoricoStatusOrcamento(Orcamento orcamento, StatusOrcamento anterior, StatusOrcamento novo, Usuario usuario) {
        this.orcamento = orcamento;
        this.statusAnterior = anterior;
        this.statusNovo = novo;
        this.usuario = usuario;
    }

    @PrePersist
    void aoCriar() {
        alteradoEm = Instant.now();
    }
}
