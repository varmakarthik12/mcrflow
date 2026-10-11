package tmdb_test

import (
	"strings"
	"testing"

	"github.com/varmakarthik12/mcrflow/internal/tmdb"
)

func TestTMDBSearchAndCache(t *testing.T) {
	client := tmdb.NewClient("")

	// Search for RRR
	results, err := client.Search("RRR")
	if err != nil {
		t.Fatalf("search failed: %v", err)
	}
	if len(results) == 0 {
		t.Fatalf("expected results for 'RRR', got 0")
	}
	if !strings.Contains(results[0].Title, "RRR") {
		t.Errorf("expected title to contain RRR, got %s", results[0].Title)
	}

	// Verify caching
	cachedResults, err := client.Search("RRR")
	if err != nil || len(cachedResults) == 0 {
		t.Fatalf("cached search failed")
	}

	// Verify poster caching
	fakePoster := []byte{0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10} // JPEG magic bytes
	client.CachePoster("poster-url-1", fakePoster)
	got, ok := client.GetCachedPoster("poster-url-1")
	if !ok || len(got) != len(fakePoster) {
		t.Fatalf("poster cache failed")
	}
}

func TestTMDBSearchNonFallbackMovie(t *testing.T) {
	client := tmdb.NewClient("")

	// Inception is NOT in the local fallback catalog, must be resolved from real TMDB
	results, err := client.Search("Inception")
	if err != nil {
		t.Fatalf("search failed: %v", err)
	}
	if len(results) == 0 {
		t.Fatalf("expected results for 'Inception' from live TMDB, got 0")
	}
	foundInception := false
	for _, r := range results {
		if strings.Contains(strings.ToLower(r.Title), "inception") {
			foundInception = true
			if !strings.HasPrefix(r.PosterPath, "http") && !strings.HasPrefix(r.PosterPath, "data:") {
				t.Errorf("expected valid poster path, got: %s", r.PosterPath)
			}
			break
		}
	}
	if !foundInception {
		t.Errorf("expected to find Inception in results: %+v", results)
	}
}

func TestTMDBGetDetails(t *testing.T) {
	client := tmdb.NewClient("")

	// Movie ID 579974 is RRR
	movie, err := client.GetDetails("579974")
	if err != nil {
		t.Fatalf("GetDetails failed: %v", err)
	}
	if movie == nil {
		t.Fatalf("expected movie object, got nil")
	}
	if !strings.Contains(movie.Title, "RRR") {
		t.Errorf("expected RRR title, got: %s", movie.Title)
	}
	if movie.Runtime <= 0 {
		t.Errorf("expected positive runtime, got: %d", movie.Runtime)
	}
	if len(movie.Genres) == 0 {
		t.Errorf("expected genres, got empty slice")
	}
}
