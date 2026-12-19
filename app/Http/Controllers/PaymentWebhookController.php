<?php

namespace App\Http\Controllers;

use App\Services\PaymentWebhookService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use RuntimeException;

class PaymentWebhookController extends Controller
{
    public function __construct(
        private readonly PaymentWebhookService $webhookService,
    ) {}

    public function handle(Request $request): JsonResponse
    {
        $rawBody = $request->getContent();
        $signature = $request->header('X-Lumiere-Signature');

        if (! $this->webhookService->verifySignature($rawBody, $signature)) {
            return response()->json(['message' => 'Signature tidak valid.'], 401);
        }

        $data = json_decode($rawBody, true);
        if (! is_array($data)) {
            return response()->json(['message' => 'Payload JSON tidak valid.'], 422);
        }

        $validator = Validator::make($data, [
            'provider' => ['required', 'string', 'max:40'],
            'event_key' => ['required', 'string', 'max:120'],
            'external_ref' => ['required', 'string', 'max:100'],
            'status' => ['required', Rule::in(['paid', 'failed', 'expired'])],
            'amount_rp' => ['required', 'integer', 'min:0'],
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $validated = $validator->validated();

        try {
            $result = $this->webhookService->processEvent(
                (string) $validated['provider'],
                (string) $validated['event_key'],
                (string) $validated['external_ref'],
                (string) $validated['status'],
                (int) $validated['amount_rp'],
                $data,
            );
        } catch (RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json([
            'ok' => true,
            'duplicate' => $result['duplicate'],
            'outcome' => $result['outcome'],
        ]);
    }
}
