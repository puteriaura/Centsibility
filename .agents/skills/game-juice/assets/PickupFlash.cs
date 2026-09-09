using System.Collections;
using UnityEngine;

/// <summary>
/// Briefly bumps a renderer's emission color when the object picks
/// something up, then fades it back down — sells the idea that the
/// collected item was "absorbed" into the player.
///
/// Requires a material using a shader with an emission property (e.g. the
/// Standard shader, or URP/HDRP Lit) with Emission already enabled in the
/// Inspector — this script only changes the emission COLOR at runtime via a
/// MaterialPropertyBlock (so it never creates a material instance), it
/// doesn't toggle the emission feature on for you.
/// </summary>
public class PickupFlash : MonoBehaviour
{
    [SerializeField] private Renderer targetRenderer;
    [SerializeField] private float flashDuration = 0.25f;
    [SerializeField] private float flashIntensity = 2f;

    private static readonly int EmissionColorId = Shader.PropertyToID("_EmissionColor");
    private MaterialPropertyBlock propBlock;
    private Coroutine running;

    private void Awake()
    {
        if (targetRenderer == null) targetRenderer = GetComponent<Renderer>();
        propBlock = new MaterialPropertyBlock();
    }

    /// <summary>Flash using the given color — pass the collected item's color for best effect.</summary>
    public void Flash(Color color)
    {
        if (targetRenderer == null) return;
        if (running != null) StopCoroutine(running);
        running = StartCoroutine(FlashRoutine(color));
    }

    private IEnumerator FlashRoutine(Color color)
    {
        float t = 0f;
        while (t < flashDuration)
        {
            t += Time.deltaTime;
            float strength = 1f - (t / flashDuration); // linear fade out
            targetRenderer.GetPropertyBlock(propBlock);
            propBlock.SetColor(EmissionColorId, color * flashIntensity * strength);
            targetRenderer.SetPropertyBlock(propBlock);
            yield return null;
        }

        targetRenderer.GetPropertyBlock(propBlock);
        propBlock.SetColor(EmissionColorId, Color.black);
        targetRenderer.SetPropertyBlock(propBlock);
        running = null;
    }
}
