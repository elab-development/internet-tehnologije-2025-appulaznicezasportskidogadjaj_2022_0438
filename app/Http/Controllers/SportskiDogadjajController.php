<?php

namespace App\Http\Controllers;

use App\Models\SportskiDogadjaj;
use App\Models\User;
use App\Http\Resources\SportskiDogadjajResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Auth;
use OpenApi\Attributes as OA;

#[OA\Info(
    title: "Dogadjaji API",
    version: "1.0.0",
    description: "API za upravljanje sportskim dogadjajima"
)]
#[OA\Server(
    url: "http://localhost:8000",
    description: "Local server"
)]
class SportskiDogadjajController extends Controller
{
    #[OA\Get(
        path: "/api/sportskidogadjaji",
        summary: "Vraca sve sportske dogadjaje",
        tags: ["Sportski dogadjaji"],
        responses: [new OA\Response(response: 200, description: "Lista sportskih dogadjaja")]
    )]
    public function index()
    {
        return SportskiDogadjajResource::collection(SportskiDogadjaj::all());
    }

    #[OA\Get(
        path: "/api/sportskidogadjaji/{id}",
        summary: "Vraca jedan sportski dogadjaj po ID",
        tags: ["Sportski dogadjaji"],
        parameters: [
            new OA\Parameter(
                name: "id",
                in: "path",
                required: true,
                schema: new OA\Schema(type: "integer")
            )
        ],
        responses: [
            new OA\Response(response: 200, description: "Jedan sportski dogadjaj"),
            new OA\Response(response: 404, description: "Dogadjaj nije pronadjen")
        ]
    )]
    public function show($id)
    {
        return new SportskiDogadjajResource(SportskiDogadjaj::findOrFail($id));
    }

    public function store(Request $request)
    {
        /** @var User $user */
        $user = Auth::user();

        if (!$user || !$user->canCreateEvent()) {
            return response()->json([
                'message' => 'Nemate dozvolu da kreirate sportski dogadjaj. Samo admin može kreirati dogadjaje.',
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'naziv' => 'required|string|max:255',
            'opis' => 'required|string',
            'lokacija' => 'required|string|max:255',
            'datumVreme' => 'required|date|after:now',
            'aktivan' => 'required|boolean',
            'korisnikId' => 'required|exists:users,id',
        ]);

        if($validator->fails()){
            return response()->json([
                'message' => 'Validacija nije prosla.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();
        $sportskiDogadjaj = SportskiDogadjaj::create($data);

        return response()->json(new SportskiDogadjajResource($sportskiDogadjaj), 201);
    }

    public function update(Request $request, $id)
    {
        /** @var User $user */
        $user = Auth::user();

        if (!$user || !$user->canEditEvent()) {
            return response()->json([
                'message' => 'Nemate dozvolu da menjate sportski dogadjaj. Samo admin i moderator mogu menjati dogadjaje.',
            ], 403);
        }

        $sportskiDogadjaj = SportskiDogadjaj::find($id);

        if(!$sportskiDogadjaj){
            return response()->json(['message' => 'SportskiDogadjaj nije pronadjen.'], 404);
        }

        $validator = Validator::make($request->all(), [
            'naziv' => 'sometimes|string|max:255',
            'opis' => 'sometimes|string',
            'lokacija' => 'sometimes|string|max:255',
            'datumVreme' => 'sometimes|date|after:now',
            'aktivan' => 'sometimes|boolean',
            'korisnikId' => 'sometimes|exists:users,id',
        ]);

        if($validator->fails()){
            return response()->json([
                'message' => 'Validacija nije prosla.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $data = $validator->validated();
        $sportskiDogadjaj->update($data);

        return response()->json(new SportskiDogadjajResource($sportskiDogadjaj), 200);
    }

    public function destroy($id)
    {
        /** @var User $user */
        $user = Auth::user();

        if (!$user || !$user->canDeleteEvent()) {
            return response()->json([
                'message' => 'Nemate dozvolu da obrišete sportski dogadjaj. Samo admin može brisati dogadjaje.',
            ], 403);
        }

        $sportskiDogadjaj = SportskiDogadjaj::find($id);

        if(!$sportskiDogadjaj){
            return response()->json(['message' => 'SportskiDogadjaj nije pronadjen.'], 404);
        }

        $sportskiDogadjaj->delete();
        return response()->json(['message' => 'SportskiDogadjaj je obrisan.'], 200);
    }
}