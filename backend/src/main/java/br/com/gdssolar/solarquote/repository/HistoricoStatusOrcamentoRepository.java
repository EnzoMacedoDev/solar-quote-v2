package br.com.gdssolar.solarquote.repository;

import br.com.gdssolar.solarquote.entity.HistoricoStatusOrcamento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface HistoricoStatusOrcamentoRepository extends JpaRepository<HistoricoStatusOrcamento, Long> {

    @Query("""
            select h from HistoricoStatusOrcamento h
              join fetch h.usuario
            where h.orcamento.id = :orcamentoId
            order by h.alteradoEm asc, h.id asc
            """)
    List<HistoricoStatusOrcamento> listarPorOrcamento(@Param("orcamentoId") Long orcamentoId);
}
