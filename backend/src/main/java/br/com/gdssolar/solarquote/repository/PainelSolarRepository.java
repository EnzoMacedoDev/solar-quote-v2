package br.com.gdssolar.solarquote.repository;

import br.com.gdssolar.solarquote.entity.PainelSolar;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PainelSolarRepository extends JpaRepository<PainelSolar, Long> {

    /** padrao: texto em minúsculas entre %, ex.: "%astro%". Procura no nome e no fabricante. */
    @Query("""
            select p from PainelSolar p
            where lower(p.nome) like :padrao or lower(p.fabricante) like :padrao
            order by p.nome
            """)
    List<PainelSolar> pesquisar(@Param("padrao") String padrao);

    @Query("""
            select p from PainelSolar p
            where p.ativo = :ativo
              and (lower(p.nome) like :padrao or lower(p.fabricante) like :padrao)
            order by p.nome
            """)
    List<PainelSolar> pesquisarPorSituacao(@Param("padrao") String padrao, @Param("ativo") boolean ativo);

    List<PainelSolar> findByAtivoTrueOrderByNomeAsc();

    boolean existsByNomeIgnoreCase(String nome);

    boolean existsByNomeIgnoreCaseAndIdNot(String nome, Long id);
}
