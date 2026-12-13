package br.com.gdssolar.solarquote.repository;

import br.com.gdssolar.solarquote.entity.SistemaFotovoltaico;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SistemaFotovoltaicoRepository extends JpaRepository<SistemaFotovoltaico, Long> {

    /** Quantos orçamentos (inclusive excluídos) usam o painel. */
    long countByPainelId(Long painelId);
}
