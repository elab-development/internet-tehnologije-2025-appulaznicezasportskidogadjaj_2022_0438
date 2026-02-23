<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\SportskiDogadjaj;
use App\Models\User;

class TestDogadjajSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        // Ensure there's at least one user to satisfy the foreign key
        $user = User::first() ?: User::factory()->create([
            'email' => 'test@example.com',
        ]);

        SportskiDogadjaj::create([
            'naziv' => 'Seeder Test Dogadjaj',
            'opis' => 'Ovo je testni dogadjaj iz seeder-a',
            'lokacija' => 'Test Arena',
            'datumVreme' => now()->addDays(7),
            'aktivan' => true,
            'korisnikId' => $user->id,
        ]);
    }
}
