package br.com.gdssolar.solarquote.repository;

import br.com.gdssolar.solarquote.domain.enums.StatusOrcamento;
import br.com.gdssolar.solarquote.entity.Orcamento;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/**
 * Todas as consultas ignoram orçamentos excluídos (excluidoEm preenchido)
 * e retornam apenas os orçamentos do usuário informado (dono = criadoPor).
 */
public interface OrcamentoRepository extends JpaRepository<Orcamento, Long> {

    /** padrao: nome do cliente em minúsculas entre %, ex.: "%paulo%". */
    @Query(value = """
            select o from Orcamento o
              join fetch o.cliente c
              join fetch o.sistema s
            where o.excluidoEm is null
              and o.criadoPor.id = :usuarioId
              and lower(c.nome) like :padrao
            """,
            countQuery = """
            select count(o) from Orcamento o join o.cliente c
            where o.excluidoEm is null and o.criadoPor.id = :usuarioId and lower(c.nome) like :padrao
            """)
    Page<Orcamento> pesquisar(@Param("usuarioId") Long usuarioId,
                              @Param("padrao") String padrao,
                              Pageable paginacao);

    @Query(value = """
            select o from Orcamento o
              join fetch o.cliente c
              join fetch o.sistema s
            where o.excluidoEm is null
              and o.criadoPor.id = :usuarioId
              and o.status = :status
              and lower(c.nome) like :padrao
            """,
            countQuery = """
            select count(o) from Orcamento o join o.cliente c
            where o.excluidoEm is null and o.criadoPor.id = :usuarioId
              and o.status = :status and lower(c.nome) like :padrao
            """)
    Page<Orcamento> pesquisarPorStatus(@Param("usuarioId") Long usuarioId,
                                       @Param("padrao") String padrao,
                                       @Param("status") StatusOrcamento status,
                                       Pageable paginacao);

    /** Cada linha: [StatusOrcamento, Long quantidade]. */
    @Query("""
            select o.status, count(o) from Orcamento o
            where o.excluidoEm is null and o.criadoPor.id = :usuarioId
            group by o.status
            """)
    List<Object[]> contarPorStatus(@Param("usuarioId") Long usuarioId);

    @Query("""
            select o from Orcamento o
              join fetch o.cliente
              join fetch o.sistema
              join fetch o.criadoPor
            where o.id = :id and o.excluidoEm is null and o.criadoPor.id = :usuarioId
            """)
    Optional<Orcamento> buscarAtivo(@Param("id") Long id, @Param("usuarioId") Long usuarioId);
}
